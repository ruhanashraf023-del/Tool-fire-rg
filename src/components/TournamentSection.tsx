import React, { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import {
  collection,
  doc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Award,
  Calendar,
  CheckCircle2,
  Copy,
  KeyRound,
  LogIn,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Swords,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

export type TournamentStatus = 'open' | 'live' | 'completed';

export interface TournamentDoc {
  id: string;
  title: string;
  mode: string;
  mapName: string;
  entryFee: string;
  prizePool: string;
  scheduleLabel: string;
  status: TournamentStatus;
  roomId?: string;
  roomPassword?: string;
  maxSlots: number;
  registeredCount: number;
  winnerTeam?: string;
  mvpName?: string;
  resultSummary?: string;
  createdBy: string;
}

export interface TournamentRegDoc {
  id: string;
  tournamentId: string;
  userId: string;
  teamName: string;
  captainName: string;
  ffUid: string;
  slotNote?: string;
  status: 'registered' | 'checked_in' | 'winner';
}

interface TournamentSectionProps {
  onCopyText: (text: string, label?: string) => void;
}

export const TournamentSection: React.FC<TournamentSectionProps> = ({ onCopyText }) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [tournaments, setTournaments] = useState<TournamentDoc[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<TournamentRegDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | TournamentStatus>('all');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Registration modal/inline target
  const [registerTargetId, setRegisterTargetId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [ffUid, setFfUid] = useState('');
  const [slotNote, setSlotNote] = useState('');
  const [submittingReg, setSubmittingReg] = useState(false);

  // Admin Console state
  const [adminOpen, setAdminOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMode, setNewMode] = useState('CS 4v4 Custom');
  const [newMapName, setNewMapName] = useState('Bermuda');
  const [newEntryFee, setNewEntryFee] = useState('Free Entry');
  const [newPrizePool, setNewPrizePool] = useState('500 Diamonds + VIP');
  const [newSchedule, setNewSchedule] = useState('Tonight 8:30 PM IST');
  const [newMaxSlots, setNewMaxSlots] = useState('16');
  const [newRoomId, setNewRoomId] = useState('');
  const [newRoomPass, setNewRoomPass] = useState('');

  // Admin Edit Room / Result state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<TournamentStatus>('open');
  const [editRoomId, setEditRoomId] = useState('');
  const [editRoomPassword, setEditRoomPassword] = useState('');
  const [editWinnerTeam, setEditWinnerTeam] = useState('');
  const [editMvpName, setEditMvpName] = useState('');
  const [editResultSummary, setEditResultSummary] = useState('');
  const [adminSelectedRosterId, setAdminSelectedRosterId] = useState<string | null>(null);
  const [adminRoster, setAdminRoster] = useState<TournamentRegDoc[]>([]);

  // Personal local Room / Event Notes (companion offline notepad)
  const STORAGE_PERSONAL_EVENT = 'te_prime_personal_event_v1';
  const [personalEvent, setPersonalEvent] = useState<{
    name: string;
    date: string;
    notes: string;
  } | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PERSONAL_EVENT);
      return raw ? (JSON.parse(raw) as { name: string; date: string; notes: string }) : null;
    } catch {
      return null;
    }
  });
  const [noteName, setNoteName] = useState('');
  const [noteDate, setNoteDate] = useState('');
  const [noteDetails, setNoteDetails] = useState('');

  const isAdmin = useMemo(
    () => Boolean(user?.email && user.email === ADMIN_EMAIL && user.emailVerified),
    [user]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser?.displayName && !captainName) {
        setCaptainName(currentUser.displayName);
      }
    });
    return () => unsub();
  }, [captainName]);

  // Listen to tournaments list (rule requires status in ['open', 'live', 'completed'])
  useEffect(() => {
    const q = query(
      collection(db, 'tournaments'),
      where('status', 'in', ['open', 'live', 'completed']),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: TournamentDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TournamentDoc, 'id'>),
        }));
        const statusOrder: Record<TournamentStatus, number> = {
          live: 0,
          open: 1,
          completed: 2,
        };
        items.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
        setTournaments(items);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'tournaments');
      }
    );
    return () => unsub();
  }, []);

  // Listen to signed-in verified user's own registrations
  useEffect(() => {
    if (!user || !user.emailVerified) {
      setMyRegistrations([]);
      return;
    }
    const q = query(
      collection(db, 'tournament_registrations'),
      where('userId', '==', user.uid),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const regs: TournamentRegDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TournamentRegDoc, 'id'>),
        }));
        setMyRegistrations(regs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'tournament_registrations');
      }
    );
    return () => unsub();
  }, [user]);

  // Admin: Listen to registrations for inspected tournament
  useEffect(() => {
    if (!isAdmin || !adminSelectedRosterId) {
      setAdminRoster([]);
      return;
    }
    const q = query(
      collection(db, 'tournament_registrations'),
      where('tournamentId', '==', adminSelectedRosterId),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setAdminRoster(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<TournamentRegDoc, 'id'>),
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'tournament_registrations');
      }
    );
    return () => unsub();
  }, [isAdmin, adminSelectedRosterId]);

  const filteredTournaments = useMemo(() => {
    if (statusFilter === 'all') return tournaments;
    return tournaments.filter((t) => t.status === statusFilter);
  }, [tournaments, statusFilter]);

  const myRegByTournamentId = useMemo(() => {
    const map = new Map<string, TournamentRegDoc>();
    for (const reg of myRegistrations) {
      map.set(reg.tournamentId, reg);
    }
    return map;
  }, [myRegistrations]);

  const handleGoogleSignIn = async () => {
    setErrorBanner(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setErrorBanner('Google sign-in cancel ya block ho gaya. Dobara try karein.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent, tournament: TournamentDoc) => {
    e.preventDefault();
    setErrorBanner(null);
    setStatusFeedback(null);

    if (!user || !user.emailVerified) {
      setErrorBanner('Registration karne ke liye verified Google account se sign-in karein.');
      return;
    }
    const cleanTeam = teamName.trim();
    const cleanCaptain = captainName.trim();
    const cleanUid = ffUid.trim();
    const cleanNote = slotNote.trim();

    if (cleanTeam.length < 2 || cleanCaptain.length < 2 || cleanUid.length < 4) {
      setErrorBanner('Team Name, Captain Name aur valid FF UID fill karein.');
      return;
    }

    setSubmittingReg(true);
    const regId = `${tournament.id}_${user.uid}`;
    try {
      const batch = writeBatch(db);
      const regRef = doc(db, 'tournament_registrations', regId);
      const tourneyRef = doc(db, 'tournaments', tournament.id);

      batch.set(regRef, {
        tournamentId: tournament.id,
        userId: user.uid,
        teamName: cleanTeam.slice(0, 60),
        captainName: cleanCaptain.slice(0, 60),
        ffUid: cleanUid.slice(0, 24),
        ...(cleanNote ? { slotNote: cleanNote.slice(0, 120) } : {}),
        status: 'registered',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.update(tourneyRef, {
        registeredCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setRegisterTargetId(null);
      setTeamName('');
      setFfUid('');
      setSlotNote('');
      setStatusFeedback(`Slot Confirmed! "${cleanTeam}" registered for ${tournament.title}.`);
    } catch (err) {
      setErrorBanner('Registration fail hua — ho sakta hai slots full ho gaye hon ya aap already registered hon.');
      handleFirestoreError(err, OperationType.WRITE, `tournament_registrations/${regId}`);
    } finally {
      setSubmittingReg(false);
    }
  };

  const handleAdminCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !user) return;
    setErrorBanner(null);
    setStatusFeedback(null);

    const id = `tourney_${Date.now()}`;
    const maxSlots = Math.max(2, Math.min(100, Number(newMaxSlots) || 16));
    try {
      await setDoc(doc(db, 'tournaments', id), {
        title: (newTitle.trim() || 'TE Prime Custom Room').slice(0, 100),
        mode: newMode.trim().slice(0, 60),
        mapName: newMapName.trim().slice(0, 40),
        entryFee: newEntryFee.trim().slice(0, 40),
        prizePool: newPrizePool.trim().slice(0, 60),
        scheduleLabel: newSchedule.trim().slice(0, 60),
        status: 'open',
        ...(newRoomId.trim() ? { roomId: newRoomId.trim().slice(0, 32) } : {}),
        ...(newRoomPass.trim() ? { roomPassword: newRoomPass.trim().slice(0, 32) } : {}),
        maxSlots,
        registeredCount: 0,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewRoomId('');
      setNewRoomPass('');
      setStatusFeedback('Naya Tournament & Custom Room publish ho gaya!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `tournaments/${id}`);
    }
  };

  const handleSeedSampleTournaments = async () => {
    if (!isAdmin || !user) return;
    setErrorBanner(null);
    const samples = [
      {
        id: `sample_cs_${Date.now()}`,
        title: 'TE Prime CS 4v4 One-Tap Cup',
        mode: 'Clash Squad 4v4',
        mapName: 'Bermuda',
        entryFee: 'Free Entry',
        prizePool: '600 Diamonds + Weekly VIP',
        scheduleLabel: 'Tonight 8:30 PM IST',
        status: 'open' as TournamentStatus,
        roomId: '48291044',
        roomPassword: '7860',
        maxSlots: 16,
      },
      {
        id: `sample_br_${Date.now() + 1}`,
        title: 'Ruhan Gaming BR Squad Scrims',
        mode: 'BR Full Map Squad',
        mapName: 'Purgatory',
        entryFee: 'Free Entry',
        prizePool: '1000 Diamonds Prize',
        scheduleLabel: 'Live Custom Lobby',
        status: 'live' as TournamentStatus,
        roomId: '99120455',
        roomPassword: '3690',
        maxSlots: 48,
      },
      {
        id: `sample_res_${Date.now() + 2}`,
        title: 'Sunday Sniper King Showdown',
        mode: 'Double AWM 1v1 / 2v2',
        mapName: 'Kalahari',
        entryFee: 'Free Entry',
        prizePool: 'Monthly VIP Pass',
        scheduleLabel: 'Completed · Last Weekend',
        status: 'completed' as TournamentStatus,
        maxSlots: 16,
        winnerTeam: 'TEAM RUHAN ESPORTS',
        mvpName: 'FARHAN_FF (14 Headshots)',
        resultSummary: 'Final round 7-4 score ke saath Team Ruhan ne Booyah jeeta.',
      },
    ];

    try {
      const batch = writeBatch(db);
      for (const s of samples) {
        batch.set(doc(db, 'tournaments', s.id), {
          title: s.title,
          mode: s.mode,
          mapName: s.mapName,
          entryFee: s.entryFee,
          prizePool: s.prizePool,
          scheduleLabel: s.scheduleLabel,
          status: s.status,
          ...(s.roomId ? { roomId: s.roomId } : {}),
          ...(s.roomPassword ? { roomPassword: s.roomPassword } : {}),
          ...(s.winnerTeam ? { winnerTeam: s.winnerTeam } : {}),
          ...(s.mvpName ? { mvpName: s.mvpName } : {}),
          ...(s.resultSummary ? { resultSummary: s.resultSummary } : {}),
          maxSlots: s.maxSlots,
          registeredCount: 0,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setStatusFeedback('3 Sample Tournaments (Open, Live & Result) add ho gaye!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'tournaments/samples');
    }
  };

  const startAdminEdit = (t: TournamentDoc) => {
    setEditingId(t.id);
    setEditStatus(t.status);
    setEditRoomId(t.roomId ?? '');
    setEditRoomPassword(t.roomPassword ?? '');
    setEditWinnerTeam(t.winnerTeam ?? '');
    setEditMvpName(t.mvpName ?? '');
    setEditResultSummary(t.resultSummary ?? '');
  };

  const handleAdminSaveUpdate = async (e: React.FormEvent, tournamentId: string) => {
    e.preventDefault();
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'tournaments', tournamentId), {
        status: editStatus,
        roomId: editRoomId.trim().slice(0, 32),
        roomPassword: editRoomPassword.trim().slice(0, 32),
        winnerTeam: editWinnerTeam.trim().slice(0, 80),
        mvpName: editMvpName.trim().slice(0, 60),
        resultSummary: editResultSummary.trim().slice(0, 240),
        updatedAt: serverTimestamp(),
      });
      setEditingId(null);
      setStatusFeedback('Custom Room ID/Password & Result updates save ho gaye!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tournaments/${tournamentId}`);
    }
  };

  const handleSavePersonalEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = noteName.trim();
    if (!cleanName) return;
    const saved = {
      name: cleanName.slice(0, 80),
      date: noteDate,
      notes: noteDetails.trim().slice(0, 200),
    };
    setPersonalEvent(saved);
    try {
      localStorage.setItem(STORAGE_PERSONAL_EVENT, JSON.stringify(saved));
    } catch {
      // Ignore storage limits
    }
    setStatusFeedback('Personal room note save ho gaya!');
  };

  const handleClearPersonalEvent = () => {
    setPersonalEvent(null);
    setNoteName('');
    setNoteDate('');
    setNoteDetails('');
    try {
      localStorage.removeItem(STORAGE_PERSONAL_EVENT);
    } catch {
      // Ignore storage limits
    }
  };

  return (
    <section
      id="tournaments"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Swords className="w-6 h-6 text-amber-400" />
            <span>Tournaments, Custom Rooms &amp; Results</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Live Custom Room ID/Password dekhein, apna team slot register karein aur latest winners check karein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'open', 'live', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                  : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {status === 'all' ? 'All Events' : status === 'completed' ? 'Results' : status}
            </button>
          ))}

          {isAdmin && (
            <button
              type="button"
              onClick={() => setAdminOpen((v) => !v)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#182030] hover:bg-slate-800 text-amber-400 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{adminOpen ? 'Close Host Console' : 'Host / Admin Console'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback & Errors */}
      {statusFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs sm:text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusFeedback}</span>
        </div>
      )}
      {errorBanner && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs sm:text-sm text-rose-200">
          {errorBanner}
        </div>
      )}

      {/* Admin Host Console */}
      {isAdmin && adminOpen && (
        <div className="p-5 rounded-xl bg-[#0B0E14] border border-amber-500/40 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="text-sm font-semibold text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Admin Tournament &amp; Custom Room Host</span>
              </div>
              <p className="text-xs text-slate-400">
                Naya custom room banayein ya neeche kisi event par Room ID / Result update karein.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedSampleTournaments}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              <span>Load 3 Sample Tournaments</span>
            </button>
          </div>

          <form onSubmit={handleAdminCreateTournament} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Tournament Title (e.g. CS 4v4 Night Cup)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              required
              placeholder="Mode (e.g. CS 4v4 / BR Squad)"
              value={newMode}
              onChange={(e) => setNewMode(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              required
              placeholder="Map (e.g. Bermuda)"
              value={newMapName}
              onChange={(e) => setNewMapName(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              required
              placeholder="Entry Fee"
              value={newEntryFee}
              onChange={(e) => setNewEntryFee(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              required
              placeholder="Prize Pool"
              value={newPrizePool}
              onChange={(e) => setNewPrizePool(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              required
              placeholder="Schedule (e.g. 9:00 PM IST)"
              value={newSchedule}
              onChange={(e) => setNewSchedule(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="number"
              min={2}
              max={100}
              placeholder="Max Slots (2-100)"
              value={newMaxSlots}
              onChange={(e) => setNewMaxSlots(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              placeholder="Custom Room ID (Optional)"
              value={newRoomId}
              onChange={(e) => setNewRoomId(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Room Password"
                value={newRoomPass}
                onChange={(e) => setNewRoomPass(e.target.value)}
                className="flex-1 h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Create</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tournaments Grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">
          Tournaments &amp; custom rooms load ho rahe hain...
        </div>
      ) : filteredTournaments.length === 0 ? (
        <div className="py-10 px-4 text-center border border-dashed border-slate-800 rounded-xl bg-[#0B0E14] space-y-3">
          <p className="text-sm text-slate-300">
            Abhi is category mein koi active tournament publish nahi hua hai.
          </p>
          <p className="text-xs text-slate-500">
            Admin (`{ADMIN_EMAIL}`) Host Console se naye custom rooms aur result updates yahan publish kar sakte hain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredTournaments.map((t) => {
            const myReg = myRegByTournamentId.get(t.id);
            const isFull = t.registeredCount >= t.maxSlots;
            const showRegForm = registerTargetId === t.id;
            const showAdminEdit = editingId === t.id;

            return (
              <div
                key={t.id}
                className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* Top Info */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono-tabular text-amber-400">
                        {t.status.toUpperCase()} · {t.mode} · {t.scheduleLabel}
                      </div>
                      <h3 className="text-lg font-bold text-white mt-0.5">{t.title}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-slate-400">Slots</div>
                      <div className="text-sm font-bold text-white font-mono-tabular">
                        {t.registeredCount} / {t.maxSlots}
                      </div>
                    </div>
                  </div>

                  {/* Specs Strip */}
                  <div className="grid grid-cols-3 border border-slate-800 rounded-lg bg-[#121722] divide-x divide-slate-800 text-xs">
                    <div className="p-2.5">
                      <div className="text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-400" />
                        <span>Map</span>
                      </div>
                      <div className="text-white font-semibold mt-0.5 truncate">{t.mapName}</div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-slate-400">Entry</div>
                      <div className="text-emerald-400 font-semibold mt-0.5 truncate">{t.entryFee}</div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-slate-400 flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-amber-400" />
                        <span>Prize</span>
                      </div>
                      <div className="text-amber-300 font-semibold mt-0.5 truncate">{t.prizePool}</div>
                    </div>
                  </div>

                  {/* Custom Room ID & Password Box */}
                  {(t.roomId || t.roomPassword) && (
                    <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                          <span>Custom Room Details</span>
                        </div>
                        <div className="text-xs sm:text-sm font-mono-tabular text-white">
                          ID: <span className="text-amber-400 font-bold">{t.roomId || 'TBA'}</span>
                          <span className="mx-2 text-slate-600">·</span>
                          Pass:{' '}
                          <span className="text-emerald-400 font-bold">
                            {t.roomPassword || 'TBA'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {t.roomId && (
                          <button
                            type="button"
                            onClick={() => onCopyText(t.roomId ?? '', 'Room ID')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3 text-amber-400" />
                            <span>ID</span>
                          </button>
                        )}
                        {t.roomPassword && (
                          <button
                            type="button"
                            onClick={() => onCopyText(t.roomPassword ?? '', 'Room Password')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3 text-emerald-400" />
                            <span>Pass</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Result Updates Block */}
                  {(t.status === 'completed' || t.winnerTeam || t.mvpName) && (
                    <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                      <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                        <Award className="w-4 h-4" />
                        <span>Match Result Update</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        Winner: {t.winnerTeam || 'Announcing Soon'}
                        {t.mvpName ? ` · MVP: ${t.mvpName}` : ''}
                      </div>
                      {t.resultSummary && (
                        <p className="text-xs text-slate-300">{t.resultSummary}</p>
                      )}
                    </div>
                  )}

                  {/* Registration Confirmation or Inline Form */}
                  {myReg && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-center justify-between gap-2">
                      <span>
                        Registered: <strong>{myReg.teamName}</strong> (UID {myReg.ffUid})
                      </span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>
                  )}

                  {showRegForm && !myReg && (
                    <form
                      onSubmit={(e) => handleRegisterSubmit(e, t)}
                      className="p-4 rounded-xl bg-[#121722] border border-slate-700 space-y-3"
                    >
                      <div className="text-xs font-semibold text-white">
                        Register Squad / Player Slot
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Team / Player Name"
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                          className="h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Captain Name"
                          value={captainName}
                          onChange={(e) => setCaptainName(e.target.value)}
                          className="h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Free Fire UID (e.g. 214598761)"
                          value={ffUid}
                          onChange={(e) => setFfUid(e.target.value)}
                          className="h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          placeholder="Role / Note (Optional)"
                          value={slotNote}
                          onChange={(e) => setSlotNote(e.target.value)}
                          className="h-10 px-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setRegisterTargetId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submittingReg}
                          className="min-h-[36px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold disabled:opacity-50"
                        >
                          {submittingReg ? 'Submitting...' : 'Confirm Registration'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Admin Inline Room & Result Updater */}
                  {isAdmin && showAdminEdit && (
                    <form
                      onSubmit={(e) => handleAdminSaveUpdate(e, t.id)}
                      className="p-4 rounded-xl bg-[#121722] border border-amber-500/40 space-y-2.5"
                    >
                      <div className="text-xs font-semibold text-amber-400">
                        Update Custom Room &amp; Result
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as TournamentStatus)}
                          className="h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs"
                        >
                          <option value="open">Status: Open</option>
                          <option value="live">Status: Live</option>
                          <option value="completed">Status: Completed</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Room ID"
                          value={editRoomId}
                          onChange={(e) => setEditRoomId(e.target.value)}
                          className="h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs font-mono-tabular"
                        />
                        <input
                          type="text"
                          placeholder="Room Password"
                          value={editRoomPassword}
                          onChange={(e) => setEditRoomPassword(e.target.value)}
                          className="h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs font-mono-tabular"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Winner Team Name"
                          value={editWinnerTeam}
                          onChange={(e) => setEditWinnerTeam(e.target.value)}
                          className="h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs"
                        />
                        <input
                          type="text"
                          placeholder="MVP Player Name"
                          value={editMvpName}
                          onChange={(e) => setEditMvpName(e.target.value)}
                          className="h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Result Summary (e.g. Final 7-4 win)"
                        value={editResultSummary}
                        onChange={(e) => setEditResultSummary(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs text-slate-400"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                        >
                          Save Update
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Admin Roster Drawer */}
                  {isAdmin && adminSelectedRosterId === t.id && (
                    <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-700 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>Registered Squads ({adminRoster.length})</span>
                        <button
                          type="button"
                          onClick={() => setAdminSelectedRosterId(null)}
                          className="text-slate-400 hover:text-white"
                        >
                          Close
                        </button>
                      </div>
                      {adminRoster.length === 0 ? (
                        <div className="text-xs text-slate-400">Abhi koi registration nahi aayi hai.</div>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {adminRoster.map((r, idx) => (
                            <li
                              key={r.id}
                              className="flex items-center justify-between border-b border-slate-800/70 pb-1 last:border-0"
                            >
                              <span>
                                #{idx + 1} <strong>{r.teamName}</strong> ({r.captainName})
                              </span>
                              <span className="font-mono-tabular text-amber-400">UID {r.ffUid}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                  {t.status === 'open' && !myReg && (
                    <>
                      {!user ? (
                        <button
                          type="button"
                          onClick={handleGoogleSignIn}
                          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Sign In to Register</span>
                        </button>
                      ) : isFull ? (
                        <span className="text-xs font-semibold text-rose-400">Slots Full</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRegisterTargetId(showRegForm ? null : t.id)}
                          className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          {showRegForm ? 'Hide Form' : 'Register Team / Slot'}
                        </button>
                      )}
                    </>
                  )}

                  {t.status !== 'open' && !myReg && (
                    <span className="text-xs text-slate-400">
                      {t.status === 'live' ? 'Match is currently Live' : 'Event Completed'}
                    </span>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() =>
                          setAdminSelectedRosterId(adminSelectedRosterId === t.id ? null : t.id)
                        }
                        className="min-h-[36px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1"
                      >
                        <Users className="w-3.5 h-3.5 text-amber-400" />
                        <span>Roster</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => (showAdminEdit ? setEditingId(null) : startAdminEdit(t))}
                        className="min-h-[36px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-slate-800 text-amber-400 border border-amber-500/40 text-xs font-medium"
                      >
                        {showAdminEdit ? 'Cancel Edit' : 'Edit Room / Result'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Personal Custom Room & Event Notes Organizer (Local Device Storage) */}
      <div className="pt-6 border-t border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSavePersonalEvent}
          className="lg:col-span-7 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Personal Custom Room &amp; Event Notes</span>
            </div>
            <span className="text-[11px] text-slate-400">Saved locally on device</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Tournament / Scrim Name"
              value={noteName}
              onChange={(e) => setNoteName(e.target.value)}
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
            <input
              type="datetime-local"
              value={noteDate}
              onChange={(e) => setNoteDate(e.target.value)}
              aria-label="Event date and time"
              className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          <input
            type="text"
            placeholder="Room ID, Password ya Squad Rules note karein..."
            value={noteDetails}
            onChange={(e) => setNoteDetails(e.target.value)}
            className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
          />

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
            >
              Save Event Note
            </button>
            {personalEvent && (
              <button
                type="button"
                onClick={handleClearPersonalEvent}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-amber-400">Saved Personal Note</div>
          {personalEvent ? (
            <div className="space-y-1.5">
              <div className="text-base font-bold text-white">{personalEvent.name}</div>
              <div className="text-xs text-slate-400 font-mono-tabular">
                {personalEvent.date
                  ? new Date(personalEvent.date).toLocaleString()
                  : 'Date not set'}
              </div>
              <p className="text-xs text-slate-300">
                {personalEvent.notes || 'No extra room notes'}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Abhi koi personal event note save nahi hai. Apne friendly custom room ki details yahan save kar sakte hain.
            </p>
          )}
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
            Personal event notes are companion reminders and do not create official rooms with Garena.
          </p>
        </div>
      </div>
    </section>
  );
};
