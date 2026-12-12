import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  ExternalLink,
  Instagram,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Ticket,
  Trash2,
  UserCheck,
  UserCog,
  Wallet,
  XCircle,
  Youtube,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  MASTER_VIP_CODE,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

export type PaidPlan = 'weekly' | 'monthly' | 'lifetime';
export type AnyVipPlan = 'none' | 'trial_12h' | PaidPlan;

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  ffUid?: string;
  isVip: boolean;
  vipPlan: AnyVipPlan;
  vipUnlockedBy: 'none' | 'code' | 'payment' | 'admin' | 'social_12h';
  vipCodeUsed?: string;
  vipExpiresAt?: Timestamp;
  socialTrialClaimed?: boolean;
}

interface VipCodeDoc {
  code: string;
  plan: PaidPlan;
  active: boolean;
  maxUses: number;
  usedCount: number;
  note?: string;
  createdBy: string;
}

interface VipPaymentRequestDoc {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  plan: PaidPlan;
  amountInr: number;
  utrReference: string;
  ffUid?: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface SocialLinksConfig {
  channelName: string;
  channelUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  youtubeName: string;
  youtubeUrl: string;
}

interface VipAndAdminSectionProps {
  onApplyVipPreset: (
    presetName: string,
    values: {
      general: number;
      redDot: number;
      scope2x: number;
      scope4x: number;
      sniper: number;
      freeLook: number;
      fireButton: string;
    }
  ) => void;
  onCopyText: (text: string, label?: string) => void;
}

const DEFAULT_SOCIAL_LINKS: SocialLinksConfig = {
  channelName: 'Ruhan Gaming 369 (Channel)',
  channelUrl: 'https://youtube.com/@ruhan_gaming369?si=v28taZnX0PTvB84V',
  instagramHandle: '@farhanraza3759',
  instagramUrl: 'https://www.instagram.com/farhanraza3759?knvt=MWJuc3N2bHZxODFobA==',
  youtubeName: '@ruhan_gaming369',
  youtubeUrl: 'https://youtube.com/@ruhan_gaming369?si=v28taZnX0PTvB84V',
};

const VIP_PLANS: Array<{
  id: PaidPlan;
  title: string;
  priceInr: number;
  duration: string;
  perks: string;
}> = [
  {
    id: 'weekly',
    title: 'Weekly VIP Pass',
    priceInr: 49,
    duration: '7 Days',
    perks: 'One-Tap Drag Pack · Lag-Fix Config',
  },
  {
    id: 'monthly',
    title: 'Monthly VIP Pass',
    priceInr: 99,
    duration: '30 Days',
    perks: 'All Pro Sensitivity · Custom DPI Pack',
  },
  {
    id: 'lifetime',
    title: 'Lifetime Prime VIP',
    priceInr: 199,
    duration: 'Lifetime',
    perks: 'Full Pro Presets · Priority Admin Unlock',
  },
];

const VIP_PRO_PRESETS = [
  {
    id: 'vip-white444',
    title: 'VIP Secret One-Tap (200+ Drag)',
    subtitle: 'Desert Eagle & M1887 Instant Headshot Lock',
    values: {
      general: 200,
      redDot: 192,
      scope2x: 176,
      scope4x: 158,
      sniper: 120,
      freeLook: 165,
      fireButton: '42% (VIP Headshot)',
    },
  },
  {
    id: 'vip-rusher-laser',
    title: 'VIP Tournament Rusher Pack',
    subtitle: 'CS Rank & Custom Room Zero-Recoil SMG',
    values: {
      general: 197,
      redDot: 188,
      scope2x: 170,
      scope4x: 150,
      sniper: 112,
      freeLook: 158,
      fireButton: '44% (VIP Rusher)',
    },
  },
];

function formatRemainingTime(ms: number): string {
  if (ms <= 0) return '00h 00m 00s';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export const VipAndAdminSection: React.FC<VipAndAdminSectionProps> = ({
  onApplyVipPreset,
  onCopyText,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  // Social 12-hour VIP Trial state
  const [socialLinks, setSocialLinks] = useState<SocialLinksConfig>(DEFAULT_SOCIAL_LINKS);
  const [socialForm, setSocialForm] = useState<SocialLinksConfig>(DEFAULT_SOCIAL_LINKS);
  const [channelFollowed, setChannelFollowed] = useState(false);
  const [instaFollowed, setInstaFollowed] = useState(false);
  const [ytSubscribed, setYtSubscribed] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // User VIP Unlock state
  const [selectedPlan, setSelectedPlan] = useState<PaidPlan>('lifetime');
  const [utrInput, setUtrInput] = useState('');
  const [ffUidInput, setFfUidInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [actionMessage, setActionMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [myRequests, setMyRequests] = useState<VipPaymentRequestDoc[]>([]);

  // Admin state
  const [adminTab, setAdminTab] = useState<'requests' | 'users' | 'codes' | 'social'>('requests');
  const [allRequests, setAllRequests] = useState<VipPaymentRequestDoc[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfileDoc[]>([]);
  const [allCodes, setAllCodes] = useState<VipCodeDoc[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // Admin locked login (Email + Password via Firebase Auth, restricted to ADMIN_EMAIL)
  const [showAdminLoginBox, setShowAdminLoginBox] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState(ADMIN_EMAIL);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');

  // Admin Full Control over any User ID
  const [editingUserUid, setEditingUserUid] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserFfUid, setEditUserFfUid] = useState('');
  const [editUserPlan, setEditUserPlan] = useState<AnyVipPlan>('lifetime');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);

  // Direct ID Provision / Override by Admin
  const [directTargetUid, setDirectTargetUid] = useState('');
  const [directTargetEmail, setDirectTargetEmail] = useState('');
  const [directTargetName, setDirectTargetName] = useState('');
  const [directTargetFfUid, setDirectTargetFfUid] = useState('');
  const [directTargetPlan, setDirectTargetPlan] = useState<AnyVipPlan>('lifetime');

  // Create new VIP code form
  const [newCodeText, setNewCodeText] = useState('');
  const [newCodePlan, setNewCodePlan] = useState<PaidPlan>('lifetime');
  const [newCodeMaxUses, setNewCodeMaxUses] = useState(1);
  const [newCodeNote, setNewCodeNote] = useState('');

  // Tick timer for 12-hour VIP countdown
  useEffect(() => {
    if (profile?.vipPlan !== 'trial_12h' || !profile?.vipExpiresAt) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [profile?.vipPlan, profile?.vipExpiresAt]);

  // Load social links config
  useEffect(() => {
    const loadLinks = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'social_links'));
        if (snap.exists()) {
          const data = snap.data() as SocialLinksConfig;
          setSocialLinks(data);
          setSocialForm(data);
        }
      } catch {
        // Use defaults if not set yet
      }
    };
    loadLinks();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setProfile(null);
        setIsAdminUser(false);
        setMyRequests([]);
        return;
      }

      try {
        const userRef = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(userRef);

        let adminFlag =
          currentUser.emailVerified && currentUser.email === ADMIN_EMAIL;

        if (!adminFlag) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            if (adminSnap.exists()) adminFlag = true;
          } catch {
            // Not an admin
          }
        }
        setIsAdminUser(adminFlag);

        if (!snap.exists()) {
          const initialProfile = {
            uid: currentUser.uid,
            email: currentUser.email || 'user@teprime.app',
            displayName: currentUser.displayName || 'Prime Gamer',
            ffUid: '',
            isVip: adminFlag,
            vipPlan: adminFlag ? ('lifetime' as const) : ('none' as const),
            vipUnlockedBy: adminFlag ? ('admin' as const) : ('none' as const),
            socialTrialClaimed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, initialProfile);
          setProfile({
            uid: currentUser.uid,
            email: initialProfile.email,
            displayName: initialProfile.displayName,
            ffUid: '',
            isVip: initialProfile.isVip,
            vipPlan: initialProfile.vipPlan,
            vipUnlockedBy: initialProfile.vipUnlockedBy,
            socialTrialClaimed: false,
          });
        } else {
          const data = snap.data() as UserProfileDoc;
          setProfile(data);
        }

        // Auto-seed master VIP code & social links when Admin signs in
        if (adminFlag) {
          const masterRef = doc(db, 'vip_codes', MASTER_VIP_CODE);
          const masterSnap = await getDoc(masterRef);
          if (!masterSnap.exists()) {
            await setDoc(masterRef, {
              code: MASTER_VIP_CODE,
              plan: 'lifetime',
              active: true,
              maxUses: 10000,
              usedCount: 0,
              note: 'Master VIP Code',
              createdBy: currentUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        // Load user's own payment requests
        const reqQ = query(
          collection(db, 'vip_requests'),
          where('userId', '==', currentUser.uid),
          limit(10)
        );
        const reqSnap = await getDocs(reqQ);
        setMyRequests(
          reqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VipPaymentRequestDoc, 'id'>) }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`);
      }
    });

    return unsub;
  }, []);

  const loadAdminData = async () => {
    if (!isAdminUser) return;
    setAdminLoading(true);
    try {
      const [reqSnap, userSnap, codeSnap] = await Promise.all([
        getDocs(query(collection(db, 'vip_requests'), orderBy('createdAt', 'desc'), limit(40))),
        getDocs(query(collection(db, 'users'), limit(50))),
        getDocs(query(collection(db, 'vip_codes'), limit(50))),
      ]);

      setAllRequests(
        reqSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VipPaymentRequestDoc, 'id'>),
        }))
      );
      setAllUsers(userSnap.docs.map((d) => d.data() as UserProfileDoc));
      setAllCodes(codeSnap.docs.map((d) => d.data() as VipCodeDoc));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin-dashboard');
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminUser) {
      loadAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminUser]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setActionMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Login nahi ho paya, dobara try karein.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminPasswordLogin = async (e: React.FormEvent, isSetupAccount = false) => {
    e.preventDefault();
    const cleanEmail = adminEmailInput.trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL.toLowerCase()) {
      setActionMessage({
        type: 'error',
        text: `Access Denied: Admin login sirf ${ADMIN_EMAIL} ke liye allowed hai!`,
      });
      return;
    }
    if (adminPasswordInput.length < 6) {
      setActionMessage({
        type: 'error',
        text: 'Kam se kam 6 characters ka Admin password daalein.',
      });
      return;
    }

    setAuthBusy(true);
    setActionMessage(null);
    try {
      if (isSetupAccount) {
        const cred = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, adminPasswordInput);
        if (!cred.user.emailVerified) {
          await sendEmailVerification(cred.user);
        }
        setActionMessage({
          type: 'success',
          text: `Admin account set ho gaya! Verification link ${ADMIN_EMAIL} par bheja gaya hai (ya Google se instant verify login karein).`,
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, adminPasswordInput);
        if (!cred.user.emailVerified) {
          await sendEmailVerification(cred.user);
          setActionMessage({
            type: 'error',
            text: `Email verify karein (${ADMIN_EMAIL} par link bheja gaya) ya instant full admin control ke liye Google Se Login karein.`,
          });
        } else {
          setActionMessage({
            type: 'success',
            text: 'Admin Control Center unlocked!',
          });
          setShowAdminLoginBox(false);
        }
      }
      setAdminPasswordInput('');
    } catch (err) {
      setActionMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Admin login failed. Sahi password daalein ya Google se login karein.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActionMessage(null);
  };

  const handleClaimSocial12hVip = async () => {
    if (!user || !profile) return;
    if (!channelFollowed || !instaFollowed || !ytSubscribed) {
      setActionMessage({
        type: 'error',
        text: 'Pehle Channel follow, Instagram follow aur YouTube subscribe teeno steps poore karein.',
      });
      return;
    }

    if (profile.socialTrialClaimed) {
      setActionMessage({
        type: 'error',
        text: 'Aap 12 Hours Free Social VIP trial pehle hi claim kar chuke hain.',
      });
      return;
    }

    setSubmitting(true);
    setActionMessage(null);
    try {
      const expiresAtDate = new Date(Date.now() + 12 * 60 * 60 * 1000);
      const expiresAtTs = Timestamp.fromDate(expiresAtDate);

      await updateDoc(doc(db, 'users', user.uid), {
        isVip: true,
        vipPlan: 'trial_12h',
        vipUnlockedBy: 'social_12h',
        socialTrialClaimed: true,
        vipExpiresAt: expiresAtTs,
        updatedAt: serverTimestamp(),
      });

      setNowMs(Date.now());
      setProfile({
        ...profile,
        isVip: true,
        vipPlan: 'trial_12h',
        vipUnlockedBy: 'social_12h',
        socialTrialClaimed: true,
        vipExpiresAt: expiresAtTs,
      });
      setActionMessage({
        type: 'success',
        text: 'Badhai ho! Channel, Instagram aur YouTube support ke liye aapka VIP 12 Hours ke liye unlock ho gaya hai!',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    const cleanCode = codeInput.trim();
    if (!/^[a-zA-Z0-9_-]{3,64}$/.test(cleanCode)) {
      setActionMessage({
        type: 'error',
        text: 'Valid VIP code daalein (sirf letters, numbers, _ ya - allowed hain).',
      });
      return;
    }

    setSubmitting(true);
    setActionMessage(null);
    try {
      const codeRef = doc(db, 'vip_codes', cleanCode);
      const codeSnap = await getDoc(codeRef);

      if (!codeSnap.exists()) {
        setActionMessage({
          type: 'error',
          text:
            cleanCode === MASTER_VIP_CODE
              ? `Code "${MASTER_VIP_CODE}" abhi activate ho raha hai — Admin (${ADMIN_EMAIL}) ke ek baar sign in karte hi ye live ho jayega.`
              : `VIP code "${cleanCode}" invalid hai ya abhi active nahi hai.`,
        });
        setSubmitting(false);
        return;
      }

      const codeData = codeSnap.data() as VipCodeDoc;
      if (!codeData.active || codeData.usedCount >= codeData.maxUses) {
        setActionMessage({
          type: 'error',
          text: 'Ye VIP code expire ho chuka hai ya iski use limit poori ho gayi hai.',
        });
        setSubmitting(false);
        return;
      }

      const batch = writeBatch(db);
      batch.update(codeRef, {
        usedCount: codeData.usedCount + 1,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', user.uid), {
        isVip: true,
        vipPlan: codeData.plan,
        vipUnlockedBy: 'code',
        vipCodeUsed: cleanCode,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      setProfile({
        ...profile,
        isVip: true,
        vipPlan: codeData.plan,
        vipUnlockedBy: 'code',
        vipCodeUsed: cleanCode,
      });
      setCodeInput('');
      setActionMessage({
        type: 'success',
        text: `Badhai ho! Code "${cleanCode}" se aapka ${codeData.plan.toUpperCase()} VIP Unlock ho gaya hai!`,
      });
      if (isAdminUser) loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `vip_codes/${cleanCode}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    const cleanUtr = utrInput.trim();
    if (cleanUtr.length < 4 || cleanUtr.length > 40) {
      setActionMessage({
        type: 'error',
        text: 'Sahi Payment Reference / UTR ID daalein (4 se 40 characters).',
      });
      return;
    }

    const planObj = VIP_PLANS.find((p) => p.id === selectedPlan) ?? VIP_PLANS[2];
    const reqId = `req_${user.uid.slice(0, 8)}_${Date.now()}`;

    setSubmitting(true);
    setActionMessage(null);
    try {
      await setDoc(doc(db, 'vip_requests', reqId), {
        userId: user.uid,
        userEmail: user.email || profile.email,
        userName: profile.displayName,
        plan: planObj.id,
        amountInr: planObj.priceInr,
        utrReference: cleanUtr,
        ffUid: ffUidInput.trim().slice(0, 32),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setMyRequests((prev) => [
        {
          id: reqId,
          userId: user.uid,
          userEmail: user.email || profile.email,
          userName: profile.displayName,
          plan: planObj.id,
          amountInr: planObj.priceInr,
          utrReference: cleanUtr,
          ffUid: ffUidInput.trim(),
          status: 'pending',
        },
        ...prev,
      ]);
      setUtrInput('');
      setActionMessage({
        type: 'success',
        text: 'Payment request submit ho gayi! Admin verify karke aapka VIP unlock kar denge.',
      });
      if (isAdminUser) loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `vip_requests/${reqId}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Admin actions
  const handleApproveRequest = async (req: VipPaymentRequestDoc) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'vip_requests', req.id), {
        status: 'approved',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', req.userId), {
        isVip: true,
        vipPlan: req.plan,
        vipUnlockedBy: 'payment',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `${req.userName} ka VIP (${req.plan}) approve aur unlock ho gaya!`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `vip_requests/${req.id}`);
    }
  };

  const handleRejectRequest = async (req: VipPaymentRequestDoc) => {
    try {
      await updateDoc(doc(db, 'vip_requests', req.id), {
        status: 'rejected',
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `vip_requests/${req.id}`);
    }
  };

  const handleAdminSetUserVip = async (
    targetUser: UserProfileDoc,
    unlock: boolean,
    plan: PaidPlan = 'lifetime'
  ) => {
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        isVip: unlock,
        vipPlan: unlock ? plan : 'none',
        vipUnlockedBy: unlock ? 'admin' : 'none',
        updatedAt: serverTimestamp(),
      });
      if (targetUser.uid === user?.uid && profile) {
        setProfile({
          ...profile,
          isVip: unlock,
          vipPlan: unlock ? plan : 'none',
          vipUnlockedBy: unlock ? 'admin' : 'none',
        });
      }
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: unlock
          ? `${targetUser.displayName} ke liye VIP (${plan}) unlock kar diya gaya!`
          : `${targetUser.displayName} ka VIP hata diya gaya.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.uid}`);
    }
  };

  const handleAdminFullSaveUser = async (e: React.FormEvent, targetUser: UserProfileDoc) => {
    e.preventDefault();
    if (!isAdminUser) return;
    const isVipNext = editUserPlan !== 'none';
    try {
      const expiresUpdate =
        editUserPlan === 'trial_12h'
          ? Timestamp.fromDate(new Date(Date.now() + 12 * 60 * 60 * 1000))
          : deleteField();

      await updateDoc(doc(db, 'users', targetUser.uid), {
        displayName: editUserName.trim().slice(0, 80) || targetUser.displayName,
        ffUid: editUserFfUid.trim().slice(0, 32),
        isVip: isVipNext,
        vipPlan: editUserPlan,
        vipUnlockedBy: isVipNext ? 'admin' : 'none',
        vipExpiresAt: expiresUpdate,
        updatedAt: serverTimestamp(),
      });
      setEditingUserUid(null);
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `User ID ${targetUser.uid} par full update save ho gaya!`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.uid}`);
    }
  };

  const handleAdminResetTrial = async (targetUser: UserProfileDoc) => {
    if (!isAdminUser) return;
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        socialTrialClaimed: false,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `${targetUser.displayName} ka 12h Social Trial reset ho gaya.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUser.uid}`);
    }
  };

  const handleAdminToggleCoAdmin = async (targetUser: UserProfileDoc, makeAdmin: boolean) => {
    if (!isAdminUser) return;
    try {
      const ref = doc(db, 'admins', targetUser.uid);
      if (makeAdmin) {
        await setDoc(ref, {
          email: targetUser.email,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(ref);
      }
      setActionMessage({
        type: 'success',
        text: makeAdmin
          ? `${targetUser.displayName} ko Co-Admin access de diya gaya.`
          : `${targetUser.displayName} ka Co-Admin access hata diya gaya.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `admins/${targetUser.uid}`);
    }
  };

  const handleAdminDeleteUser = async (targetUid: string) => {
    if (!isAdminUser) return;
    try {
      await deleteDoc(doc(db, 'users', targetUid));
      setConfirmDeleteUid(null);
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `User ID ${targetUid} delete kar diya gaya.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${targetUid}`);
    }
  };

  const handleAdminDirectProvisionId = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUser) return;
    const cleanUid = directTargetUid.trim();
    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(cleanUid)) {
      setActionMessage({
        type: 'error',
        text: 'Valid User ID daalein (3–128 letters, numbers, _ ya -).',
      });
      return;
    }
    const cleanEmail = directTargetEmail.trim() || `${cleanUid}@teprime.app`;
    const cleanName = directTargetName.trim().slice(0, 80) || 'TE Prime Player';
    const isVipNext = directTargetPlan !== 'none';

    try {
      const existingSnap = await getDoc(doc(db, 'users', cleanUid));
      if (existingSnap.exists()) {
        await updateDoc(doc(db, 'users', cleanUid), {
          displayName: cleanName,
          ffUid: directTargetFfUid.trim().slice(0, 32),
          isVip: isVipNext,
          vipPlan: directTargetPlan,
          vipUnlockedBy: isVipNext ? 'admin' : 'none',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'users', cleanUid), {
          uid: cleanUid,
          email: cleanEmail.slice(0, 160),
          displayName: cleanName,
          ffUid: directTargetFfUid.trim().slice(0, 32),
          isVip: isVipNext,
          vipPlan: directTargetPlan,
          vipUnlockedBy: isVipNext ? 'admin' : 'none',
          socialTrialClaimed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setDirectTargetUid('');
      setDirectTargetEmail('');
      setDirectTargetName('');
      setDirectTargetFfUid('');
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `ID "${cleanUid}" par full VIP & Profile control apply ho gaya!`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${cleanUid}`);
    }
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdminUser) return;
    const clean = newCodeText.trim();
    if (!/^[a-zA-Z0-9_-]{3,64}$/.test(clean)) {
      setActionMessage({
        type: 'error',
        text: 'Code me kam se kam 3 letters/numbers daalein (spaces allowed nahi).',
      });
      return;
    }

    try {
      await setDoc(doc(db, 'vip_codes', clean), {
        code: clean,
        plan: newCodePlan,
        active: true,
        maxUses: Math.max(1, Math.min(100000, newCodeMaxUses)),
        usedCount: 0,
        note: newCodeNote.trim().slice(0, 120),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewCodeText('');
      setNewCodeNote('');
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `Naya VIP Code "${clean}" ban gaya hai! Ab aap ise kisi ko bhi de sakte hain.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `vip_codes/${clean}`);
    }
  };

  const handleToggleCodeActive = async (codeItem: VipCodeDoc) => {
    try {
      await updateDoc(doc(db, 'vip_codes', codeItem.code), {
        active: !codeItem.active,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `vip_codes/${codeItem.code}`);
    }
  };

  const handleDeleteCode = async (codeId: string) => {
    if (!isAdminUser) return;
    try {
      await deleteDoc(doc(db, 'vip_codes', codeId));
      await loadAdminData();
      setActionMessage({
        type: 'success',
        text: `VIP Code "${codeId}" delete ho gaya.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `vip_codes/${codeId}`);
    }
  };

  const handleSaveSocialLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminUser) return;
    try {
      const payload = {
        channelName: socialForm.channelName.trim() || DEFAULT_SOCIAL_LINKS.channelName,
        channelUrl: socialForm.channelUrl.trim() || DEFAULT_SOCIAL_LINKS.channelUrl,
        instagramHandle: socialForm.instagramHandle.trim() || DEFAULT_SOCIAL_LINKS.instagramHandle,
        instagramUrl: socialForm.instagramUrl.trim() || DEFAULT_SOCIAL_LINKS.instagramUrl,
        youtubeName: socialForm.youtubeName.trim() || DEFAULT_SOCIAL_LINKS.youtubeName,
        youtubeUrl: socialForm.youtubeUrl.trim() || DEFAULT_SOCIAL_LINKS.youtubeUrl,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'settings', 'social_links'), payload);
      setSocialLinks({
        channelName: payload.channelName,
        channelUrl: payload.channelUrl,
        instagramHandle: payload.instagramHandle,
        instagramUrl: payload.instagramUrl,
        youtubeName: payload.youtubeName,
        youtubeUrl: payload.youtubeUrl,
      });
      setActionMessage({
        type: 'success',
        text: 'Channel, Instagram aur YouTube links save ho gaye!',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/social_links');
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return allUsers;
    return allUsers.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
    );
  }, [allUsers, userSearch]);

  const trialRemainingMs = useMemo(() => {
    if (profile?.vipPlan !== 'trial_12h' || !profile.vipExpiresAt) return null;
    return profile.vipExpiresAt.toMillis() - nowMs;
  }, [profile?.vipPlan, profile?.vipExpiresAt, nowMs]);

  const isTrialExpired =
    profile?.vipPlan === 'trial_12h' && trialRemainingMs !== null && trialRemainingMs <= 0;

  const isVipActive = Boolean(
    isAdminUser || (profile?.isVip && !isTrialExpired)
  );

  const allSocialDone = channelFollowed && instaFollowed && ytSubscribed;

  return (
    <section
      id="vip-zone"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
            <Crown className="w-4 h-4" />
            <span>VIP Pass & Admin Unlock Center</span>
          </div>
          <h2 className="text-2xl font-semibold text-white tracking-tight mt-1">
            TE Prime VIP Unlock
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            12 Hours Free VIP paane ke liye Channel, Instagram aur YouTube follow/subscribe karein, ya VIP Code (<span className="font-mono-tabular text-amber-300">{MASTER_VIP_CODE}</span>) / Payment se unlock karein.
          </p>
        </div>

        {/* Account Status / Login Control */}
        <div className="flex items-center gap-3 shrink-0">
          {!authReady ? (
            <span className="text-xs text-slate-400">Loading account...</span>
          ) : user ? (
            <div className="flex items-center gap-3 bg-[#0B0E14] border border-slate-800 rounded-xl px-4 py-2">
              <div className="text-right">
                <div className="text-xs font-semibold text-white">
                  {profile?.displayName || user.displayName || 'Player'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular">
                  {isAdminUser
                    ? 'Admin · VIP Active'
                    : isVipActive
                    ? profile?.vipPlan === 'trial_12h' && trialRemainingMs !== null
                      ? `12h VIP · ${formatRemainingTime(trialRemainingMs)}`
                      : `VIP (${profile?.vipPlan})`
                    : isTrialExpired
                    ? '12h Trial Expired'
                    : 'Free Account'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={authBusy}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>{authBusy ? 'Signing in...' : 'Google Se Login Karein'}</span>
            </button>
          )}
        </div>
      </div>

      {actionMessage && (
        <div
          className={`rounded-xl px-4 py-3 border text-sm flex items-center gap-2.5 ${
            actionMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
          }`}
        >
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* VIP Exclusive Presets (Locked vs Unlocked) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-white">
            VIP Pro Tournament Sensitivity Pack
          </h3>
          <div className="text-xs font-mono-tabular text-slate-400 flex items-center gap-2">
            {profile?.vipPlan === 'trial_12h' && trialRemainingMs !== null && trialRemainingMs > 0 && (
              <span className="text-amber-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>12h Trial Left: {formatRemainingTime(trialRemainingMs)}</span>
              </span>
            )}
            <span>{isVipActive ? 'Unlocked' : 'VIP Required'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VIP_PRO_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
                isVipActive
                  ? 'bg-[#0B0E14] border-amber-500/40'
                  : 'bg-[#0B0E14]/70 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-semibold text-white">{preset.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{preset.subtitle}</div>
                </div>
                {isVipActive ? (
                  <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-500 shrink-0" />
                )}
              </div>

              {isVipActive ? (
                <>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono-tabular bg-[#121722] p-3 rounded-lg border border-slate-800">
                    <div>Gen: <span className="text-amber-400 font-bold">{preset.values.general}</span></div>
                    <div>Red Dot: <span className="text-white font-bold">{preset.values.redDot}</span></div>
                    <div>2x: <span className="text-white font-bold">{preset.values.scope2x}</span></div>
                    <div>4x: <span className="text-white font-bold">{preset.values.scope4x}</span></div>
                    <div>Sniper: <span className="text-white font-bold">{preset.values.sniper}</span></div>
                    <div>Fire: <span className="text-amber-300 font-bold">{preset.values.fireButton.split(' ')[0]}</span></div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyVipPreset(preset.title, preset.values)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
                  >
                    VIP Sensitivity Apply Karo
                  </button>
                </>
              ) : (
                <div className="text-xs text-slate-400 bg-[#121722] px-3.5 py-2.5 rounded-lg border border-slate-800">
                  Niche 12 Hours Free Follow/Subscribe, VIP Code, ya VIP Pass lekar ye Pro Tournament sensitivity unlock karein.
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 12 Hours Free Social VIP Unlock Card */}
      <div className="bg-[#0B0E14] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
              <Clock className="w-4 h-4" />
              <span>12 Hours Free VIP Unlock</span>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-white mt-0.5">
              Channel, Instagram Follow Aur YouTube Subscribe Karo — 12 Hours VIP Pao
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Teeno steps poore karke turant 12 ghante ke liye bilkul free VIP unlock karein.
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-400 shrink-0">
            {[channelFollowed, instaFollowed, ytSubscribed].filter(Boolean).length} / 3 Completed
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Channel Follow */}
          <div
            className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
              channelFollowed
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-[#121722] border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Step 1</div>
                  <div className="text-sm font-semibold text-white">{socialLinks.channelName}</div>
                </div>
              </div>
              {channelFollowed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            </div>

            <a
              href={socialLinks.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setChannelFollowed(true)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                channelFollowed
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-white border border-slate-700'
              }`}
            >
              <span>{channelFollowed ? 'Channel Followed' : 'Channel Follow Karo'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Step 2: Instagram Follow */}
          <div
            className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
              instaFollowed
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-[#121722] border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Step 2</div>
                  <div className="text-sm font-semibold text-white">
                    Instagram {socialLinks.instagramHandle}
                  </div>
                </div>
              </div>
              {instaFollowed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            </div>

            <a
              href={socialLinks.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setInstaFollowed(true)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                instaFollowed
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-white border border-slate-700'
              }`}
            >
              <span>{instaFollowed ? 'Instagram Followed' : 'Instagram Follow Karo'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Step 3: YouTube Subscribe */}
          <div
            className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
              ytSubscribed
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-[#121722] border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Youtube className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Step 3</div>
                  <div className="text-sm font-semibold text-white">
                    YouTube {socialLinks.youtubeName}
                  </div>
                </div>
              </div>
              {ytSubscribed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            </div>

            <a
              href={socialLinks.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setYtSubscribed(true)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                ytSubscribed
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-white border border-slate-700'
              }`}
            >
              <span>{ytSubscribed ? 'YouTube Subscribed' : 'YouTube Subscribe Karo'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-400">
            {!user
              ? '12 Hours VIP unlock karne ke liye pehle Google Se Login Karein.'
              : profile?.socialTrialClaimed
              ? 'Aapka 12 Hours Social VIP trial claim ho chuka hai.'
              : allSocialDone
              ? 'Teeno steps poore ho gaye! Ab button dabakar 12 Hours VIP unlock karein.'
              : 'Upar diye gaye teeno links follow/subscribe karne par unlock button active hoga.'}
          </div>

          {!user ? (
            <button
              type="button"
              onClick={handleSignIn}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>Login & Claim 12h VIP</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClaimSocial12hVip}
              disabled={!allSocialDone || submitting || Boolean(profile?.socialTrialClaimed)}
              className={`min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                allSocialDone && !profile?.socialTrialClaimed
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-[#182030] text-slate-500 border border-slate-800 cursor-not-allowed'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>
                {profile?.socialTrialClaimed
                  ? '12 Hours VIP Claimed'
                  : '12 Hours VIP Unlock Karo'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Unlock Methods: VIP Code + Paid Plans + Locked Admin Login */}
      {!user ? (
        <div className="p-6 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
          <div className="text-center space-y-3">
            <p className="text-sm text-slate-300">
              VIP code (<span className="font-mono-tabular text-amber-300">{MASTER_VIP_CODE}</span>) redeem karne, payment submit karne, ya Admin panel kholne ke liye login karein.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Google Se Login Karein</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAdminLoginBox((v) => !v)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#121722] hover:border-amber-500 text-amber-400 border border-slate-700 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Login ({ADMIN_EMAIL})</span>
              </button>
            </div>
          </div>

          {showAdminLoginBox && (
            <form
              onSubmit={(e) => handleAdminPasswordLogin(e, false)}
              className="max-w-md mx-auto p-4 rounded-xl bg-[#121722] border border-amber-500/40 space-y-3"
            >
              <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Restricted Login (Sirf {ADMIN_EMAIL})</span>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Admin Gmail</label>
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Enter Firebase Admin password"
                  className="w-full h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="flex-1 min-h-[38px] px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
                >
                  Admin Sign In
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={(e) => handleAdminPasswordLogin(e, true)}
                  className="min-h-[38px] px-3 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs"
                >
                  First-Time Setup
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Option 1: VIP Code Redeem */}
          <form
            onSubmit={handleRedeemCode}
            className="lg:col-span-5 bg-[#0B0E14] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Ticket className="w-4 h-4 text-amber-400" />
                <span>VIP Code Redeem Karo</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Agar aapko Admin ne VIP code diya hai (jaise <span className="font-mono-tabular text-amber-300">{MASTER_VIP_CODE}</span>), toh niche daalkar instant VIP unlock karein.
              </p>
              <div>
                <label htmlFor="vip-code-input" className="block text-xs text-slate-300 mb-1.5">
                  VIP Code Daalein
                </label>
                <input
                  id="vip-code-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={`Jaise ${MASTER_VIP_CODE}`}
                  required
                  className="w-full h-11 px-3.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>{submitting ? 'Checking Code...' : 'VIP Code Unlock Karo'}</span>
            </button>
          </form>

          {/* Option 2: Paise Dekar VIP Unlock (Payment Request) */}
          <form
            onSubmit={handleSubmitPayment}
            className="lg:col-span-7 bg-[#0B0E14] border border-slate-800 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Wallet className="w-4 h-4 text-amber-400" />
                <span>Paise Dekar VIP Unlock Karo</span>
              </div>
              <span className="text-xs text-slate-400">UPI / Payment Verify</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {VIP_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors ${
                    selectedPlan === plan.id
                      ? 'bg-amber-500/15 border-amber-500 text-white'
                      : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs text-slate-400">{plan.duration}</div>
                  <div className="text-lg font-bold text-amber-400 font-mono-tabular mt-0.5">
                    ₹{plan.priceInr}
                  </div>
                  <div className="text-xs font-semibold text-white mt-0.5">{plan.title}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="utr-input" className="block text-xs text-slate-300 mb-1.5">
                  Payment UTR / Transaction ID
                </label>
                <input
                  id="utr-input"
                  type="text"
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value)}
                  placeholder="e.g. 421988341209"
                  required
                  className="w-full h-11 px-3.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label htmlFor="ff-uid-input" className="block text-xs text-slate-300 mb-1.5">
                  Aapka Game UID (Optional)
                </label>
                <input
                  id="ff-uid-input"
                  type="text"
                  value={ffUidInput}
                  onChange={(e) => setFfUidInput(e.target.value)}
                  placeholder="e.g. 2145678901"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="text-xs text-slate-400">
                Payment ke baad UTR daalein — Admin approve karte hi VIP unlock ho jayega.
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm whitespace-nowrap shrink-0 transition-colors"
              >
                Payment Submit Karo
              </button>
            </div>

            {myRequests.length > 0 && (
              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <div className="text-xs font-medium text-slate-400">Aapki Payment Requests</div>
                <div className="space-y-1.5">
                  {myRequests.slice(0, 3).map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#121722] border border-slate-800 font-mono-tabular"
                    >
                      <span>
                        {req.plan.toUpperCase()} · ₹{req.amountInr} · UTR {req.utrReference}
                      </span>
                      <span
                        className={
                          req.status === 'approved'
                            ? 'text-emerald-400 font-semibold'
                            : req.status === 'rejected'
                            ? 'text-rose-400 font-semibold'
                            : 'text-amber-400 font-semibold'
                        }
                      >
                        {req.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* ADMIN CONTROL PANEL */}
      {isAdminUser && (
        <div className="border-t border-amber-500/30 pt-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Control Center ({user?.email})</span>
              </div>
              <h3 className="text-xl font-semibold text-white mt-0.5">
                Admin Panel — Kisi Ko Bhi VIP Unlock Karke Dein
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadAdminData}
                disabled={adminLoading}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-medium flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${adminLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAdminTab('requests')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                adminTab === 'requests'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#0B0E14] text-slate-300 border border-slate-800'
              }`}
            >
              Payment Requests ({allRequests.filter((r) => r.status === 'pending').length} Pending)
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('users')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                adminTab === 'users'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#0B0E14] text-slate-300 border border-slate-800'
              }`}
            >
              All Users ({allUsers.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('codes')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                adminTab === 'codes'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#0B0E14] text-slate-300 border border-slate-800'
              }`}
            >
              VIP Codes ({allCodes.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminTab('social')}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                adminTab === 'social'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#0B0E14] text-slate-300 border border-slate-800'
              }`}
            >
              Social Links (12h VIP)
            </button>
          </div>

          {/* Tab 1: Payment Requests */}
          {adminTab === 'requests' && (
            <div className="space-y-2.5">
              {allRequests.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#0B0E14] border border-slate-800 text-sm text-slate-400 text-center">
                  Abhi koi payment request nahi aayi hai.
                </div>
              ) : (
                allRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-white">
                        {req.userName} <span className="text-xs text-slate-400">({req.userEmail})</span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono-tabular">
                        Plan: {req.plan.toUpperCase()} · ₹{req.amountInr} · UTR: {req.utrReference}
                        {req.ffUid ? ` · UID: ${req.ffUid}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {req.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveRequest(req)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve & Unlock VIP</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectRequest(req)}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-rose-500/20 text-rose-300 border border-slate-700 text-xs font-medium"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-xs font-mono-tabular font-semibold ${
                            req.status === 'approved' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {req.status.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 2: Unlimited Full Control Over Any User ID */}
          {adminTab === 'users' && (
            <div className="space-y-4">
              {/* Direct Any User ID Full Provision / Control */}
              <form
                onSubmit={handleAdminDirectProvisionId}
                className="p-4 rounded-xl bg-[#0B0E14] border border-amber-500/40 space-y-3"
              >
                <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <UserCog className="w-4 h-4" />
                  <span>Unlimited Full Control — Kisi Bhi User ID Ko Direct Edit / VIP Unlock Karo</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                  <input
                    type="text"
                    required
                    value={directTargetUid}
                    onChange={(e) => setDirectTargetUid(e.target.value)}
                    placeholder="Target User ID / UID"
                    className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                  <input
                    type="email"
                    value={directTargetEmail}
                    onChange={(e) => setDirectTargetEmail(e.target.value)}
                    placeholder="Gmail (optional if existing)"
                    className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={directTargetName}
                    onChange={(e) => setDirectTargetName(e.target.value)}
                    placeholder="Player Name"
                    className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={directTargetFfUid}
                    onChange={(e) => setDirectTargetFfUid(e.target.value)}
                    placeholder="Free Fire UID"
                    className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                  <div className="flex gap-1.5">
                    <select
                      value={directTargetPlan}
                      onChange={(e) => setDirectTargetPlan(e.target.value as AnyVipPlan)}
                      className="flex-1 h-9 px-2 rounded-lg bg-[#121722] border border-slate-700 text-white"
                    >
                      <option value="lifetime">Lifetime VIP</option>
                      <option value="monthly">Monthly VIP</option>
                      <option value="weekly">Weekly VIP</option>
                      <option value="trial_12h">12h Trial</option>
                      <option value="none">Free (Revoke)</option>
                    </select>
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold whitespace-nowrap"
                    >
                      Apply ID
                    </button>
                  </div>
                </div>
              </form>

              <div className="relative max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="User email, name ya UID search karein..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#0B0E14] overflow-hidden">
                {filteredUsers.map((u) => {
                  const isEditingThis = editingUserUid === u.uid;
                  return (
                    <div key={u.uid} className="p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {u.displayName}{' '}
                            {u.ffUid && (
                              <span className="text-xs text-amber-300 font-mono-tabular">
                                · FF UID {u.ffUid}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-mono-tabular">
                            {u.email} · ID: {u.uid} · {u.isVip ? `VIP (${u.vipPlan})` : 'Free'}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!u.isVip ? (
                            <button
                              type="button"
                              onClick={() => handleAdminSetUserVip(u, true, 'lifetime')}
                              className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Unlock Lifetime</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAdminSetUserVip(u, false)}
                              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-rose-500/20 text-rose-300 border border-slate-700 text-xs font-medium"
                            >
                              Revoke VIP
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (isEditingThis) {
                                setEditingUserUid(null);
                              } else {
                                setEditingUserUid(u.uid);
                                setEditUserName(u.displayName);
                                setEditUserFfUid(u.ffUid ?? '');
                                setEditUserPlan(u.vipPlan);
                              }
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-lg bg-[#182030] hover:border-amber-500 text-amber-400 border border-slate-700 text-xs font-medium flex items-center gap-1"
                          >
                            <UserCog className="w-3.5 h-3.5" />
                            <span>{isEditingThis ? 'Close' : 'Full Control'}</span>
                          </button>

                          {u.email !== ADMIN_EMAIL && (
                            confirmDeleteUid === u.uid ? (
                              <button
                                type="button"
                                onClick={() => handleAdminDeleteUser(u.uid)}
                                className="min-h-[34px] px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                              >
                                Confirm Delete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUid(u.uid)}
                                aria-label="Delete user ID"
                                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#182030] hover:text-rose-400 text-slate-400 border border-slate-700"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {isEditingThis && (
                        <form
                          onSubmit={(e) => handleAdminFullSaveUser(e, u)}
                          className="p-3.5 rounded-lg bg-[#121722] border border-amber-500/40 space-y-3"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                            <input
                              type="text"
                              value={editUserName}
                              onChange={(e) => setEditUserName(e.target.value)}
                              placeholder="Display Name"
                              className="h-9 px-2.5 rounded bg-[#0B0E14] border border-slate-700 text-white"
                            />
                            <input
                              type="text"
                              value={editUserFfUid}
                              onChange={(e) => setEditUserFfUid(e.target.value)}
                              placeholder="Free Fire UID"
                              className="h-9 px-2.5 rounded bg-[#0B0E14] border border-slate-700 text-white font-mono-tabular"
                            />
                            <select
                              value={editUserPlan}
                              onChange={(e) => setEditUserPlan(e.target.value as AnyVipPlan)}
                              className="h-9 px-2.5 rounded bg-[#0B0E14] border border-slate-700 text-white"
                            >
                              <option value="lifetime">Lifetime VIP</option>
                              <option value="monthly">Monthly VIP</option>
                              <option value="weekly">Weekly VIP</option>
                              <option value="trial_12h">12h Trial</option>
                              <option value="none">Free (No VIP)</option>
                            </select>
                            <button
                              type="submit"
                              className="h-9 px-3 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold"
                            >
                              Save Full Changes
                            </button>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => handleAdminResetTrial(u)}
                              className="px-3 py-1 rounded bg-[#0B0E14] border border-slate-700 text-slate-300 hover:border-amber-500"
                            >
                              Reset 12h Trial
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminToggleCoAdmin(u, true)}
                              className="px-3 py-1 rounded bg-[#0B0E14] border border-slate-700 text-emerald-300 hover:border-emerald-500"
                            >
                              Grant Co-Admin
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminToggleCoAdmin(u, false)}
                              className="px-3 py-1 rounded bg-[#0B0E14] border border-slate-700 text-rose-300 hover:border-rose-500"
                            >
                              Revoke Co-Admin
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: VIP Codes Manager (including Ruhan786Golu) */}
          {adminTab === 'codes' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateCode}
                className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Naya VIP Code</label>
                  <input
                    type="text"
                    value={newCodeText}
                    onChange={(e) => setNewCodeText(e.target.value)}
                    placeholder="e.g. PrimeKing786"
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Plan</label>
                  <select
                    value={newCodePlan}
                    onChange={(e) => setNewCodePlan(e.target.value as PaidPlan)}
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Max Uses</label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    value={newCodeMaxUses}
                    onChange={(e) => setNewCodeMaxUses(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Buyer Note</label>
                  <input
                    type="text"
                    value={newCodeNote}
                    onChange={(e) => setNewCodeNote(e.target.value)}
                    placeholder="Optional name"
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Code Banao</span>
                </button>
              </form>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#0B0E14] overflow-hidden">
                {allCodes.map((c) => (
                  <div
                    key={c.code}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-amber-400 font-mono-tabular">
                          {c.code}
                        </span>
                        <span className="text-xs text-slate-400 font-mono-tabular">
                          · {c.plan.toUpperCase()} · Used {c.usedCount}/{c.maxUses}
                        </span>
                      </div>
                      {c.note && <div className="text-xs text-slate-500 mt-0.5">{c.note}</div>}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onCopyText(c.code, 'VIP Code')}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCodeActive(c)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          c.active
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCode(c.code)}
                        aria-label="Delete VIP code"
                        className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#182030] hover:text-rose-400 text-slate-400 border border-slate-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Social Links Config for 12h VIP */}
          {adminTab === 'social' && (
            <form
              onSubmit={handleSaveSocialLinks}
              className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4"
            >
              <div className="text-sm font-semibold text-white">
                Apne Channel, Instagram Aur YouTube Links Update Karein
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Channel Name</label>
                  <input
                    type="text"
                    value={socialForm.channelName}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, channelName: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Channel Link (Telegram / WhatsApp)
                  </label>
                  <input
                    type="url"
                    value={socialForm.channelUrl}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, channelUrl: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Instagram Handle</label>
                  <input
                    type="text"
                    value={socialForm.instagramHandle}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, instagramHandle: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Instagram Profile URL</label>
                  <input
                    type="url"
                    value={socialForm.instagramUrl}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, instagramUrl: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">YouTube Channel Name</label>
                  <input
                    type="text"
                    value={socialForm.youtubeName}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, youtubeName: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">YouTube Channel URL</label>
                  <input
                    type="url"
                    value={socialForm.youtubeUrl}
                    onChange={(e) =>
                      setSocialForm((p) => ({ ...p, youtubeUrl: e.target.value }))
                    }
                    required
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm font-mono-tabular focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
                >
                  Social Links Save Karo
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
};
