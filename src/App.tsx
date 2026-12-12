/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Copy,
  Crosshair,
  Crown,
  Dices,
  Flame,
  Gamepad2,
  HardDrive,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  MemoryStick,
  RotateCcw,
  Search,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Youtube,
  Zap,
} from 'lucide-react';
import {
  ALL_RAM_OPTIONS,
  ALL_STORAGE_OPTIONS,
  PHONE_DATABASE,
  PhoneSpec,
  formatStorageLabel,
} from './data/phones';
import {
  FingerSetup,
  FreeFireMode,
  GameId,
  GyroMode,
  Playstyle,
  SensitivityMetric,
  SensitivityProfile,
  formatProfileForCopy,
  generateSensitivityProfile,
} from './utils/sensitivityEngine';
import { PhoneSelectorModal } from './components/PhoneSelectorModal';
import { NicknameStudio } from './components/NicknameStudio';
import { AimTesterPad } from './components/AimTesterPad';
import { CharacterComboSection } from './components/CharacterComboSection';
import { VipAndAdminSection } from './components/VipAndAdminSection';
import { DeviceFullInspector } from './components/DeviceFullInspector';
import { ProTrainingAndHudHub } from './components/ProTrainingAndHudHub';
import { ProLibraryAndFinder } from './components/ProLibraryAndFinder';
import { GamingStatsSection } from './components/GamingStatsSection';
import { TournamentSection } from './components/TournamentSection';
import { WallpaperGallerySection } from './components/WallpaperGallerySection';
import {
  AboutAndSettingsSection,
  AppLanguageMode,
  AppThemeMode,
} from './components/AboutAndSettingsSection';
import { BermudaMapStrategySection } from './components/BermudaMapStrategySection';
import { WeaponsAndGlooSection } from './components/WeaponsAndGlooSection';
import { AcademyAndRewardsSection } from './components/AcademyAndRewardsSection';
import { AiCoachSection } from './components/AiCoachSection';
import { ProToolsAndFunZoneSection } from './components/ProToolsAndFunZoneSection';
import { NewVideoPopupModal } from './components/NewVideoPopupModal';
import { FFComboPreset } from './data/ffCharacters';
import { ProLibraryPreset } from './data/proPresetsAndFinder';
import { parsePhoneDetailsText } from './utils/phoneDetailParser';

interface SavedProfileEntry {
  id: string;
  name: string;
  profile: SensitivityProfile;
}

type WorkspaceTab =
  | 'sensitivity'
  | 'characters'
  | 'hud-training'
  | 'weapons-gloo'
  | 'academy-rewards'
  | 'ai-coach'
  | 'map-strategy'
  | 'pro-library'
  | 'device-checker'
  | 'aim-arena'
  | 'stats'
  | 'tools-fun'
  | 'studio'
  | 'tournaments'
  | 'wallpapers'
  | 'vip-about';

const WORKSPACE_TABS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
}> = [
  { id: 'sensitivity', label: 'Sensitivity', icon: Sliders, keywords: ['sensitivity', 'one tap', 'headshot', 'red dot', '2x', '4x', 'sniper', 'dpi'] },
  { id: 'ai-coach', label: 'AI Coach', icon: Bot, keywords: ['ai', 'coach', 'assistant', 'gemini', 'help', 'chat', 'strategy'] },
  { id: 'academy-rewards', label: 'Esports & Academy', icon: Compass, keywords: ['esports', 'ffic', 'ffws', 'ffmai', 'roadmap', 'academy', 'quiz', 'xp', 'rewards', 'bookmarks'] },
  { id: 'weapons-gloo', label: 'Weapons & Gloo', icon: Shield, keywords: ['gun', 'weapon', 'gloo', 'wall', 'awm', 'mp40', 'ump', 'm1887', 'tips', 'tricks'] },
  { id: 'characters', label: 'Character Skills', icon: Flame, keywords: ['character', 'skill', 'pet', 'falco', 'waggor', 'synergy', 'combo', 'tatsuya', 'orion', 'alok'] },
  { id: 'hud-training', label: 'HUD & Training', icon: Gamepad2, keywords: ['hud', '2 finger', '3 finger', '4 finger', '5 finger', '6 finger', 'claw', 'lag', 'fps', 'battery'] },
  { id: 'map-strategy', label: 'Map Strategy', icon: MapIcon, keywords: ['map', 'bermuda', 'zone', 'graveyard', 'pochinok', 'mill', 'observatory', 'zoom'] },
  { id: 'pro-library', label: 'Pro Library', icon: Layers, keywords: ['pro', 'preset', 'compare', 'finder', 'auto tune'] },
  { id: 'device-checker', label: 'Device Checker', icon: Smartphone, keywords: ['phone', 'device', 'ram', 'storage', 'vivo', 'redmi', 'iphone', 'samsung', 'iqoo', 'poco'] },
  { id: 'aim-arena', label: 'Aim Arena', icon: Crosshair, keywords: ['aim', 'reaction', 'headshot', 'practice', 'target'] },
  { id: 'stats', label: 'KD & Stats', icon: BarChart3, keywords: ['kd', 'stats', 'rank', 'heroic', 'grandmaster', 'calculator', 'ppi', 'tournament points'] },
  { id: 'tools-fun', label: 'Pro Tools & Fun', icon: Dices, keywords: ['crosshair', 'cps', 'stopwatch', 'wheel', 'quiz', 'memory', 'poll', 'creator', 'youtube'] },
  { id: 'studio', label: 'Name & Banner', icon: Sparkles, keywords: ['name', 'nickname', 'tool fire rg', 'clan', 'guild', 'bio', 'logo', 'banner'] },
  { id: 'tournaments', label: 'Tournaments', icon: Swords, keywords: ['tournament', 'custom room', 'room id', 'password', 'scrims'] },
  { id: 'wallpapers', label: 'Wallpapers', icon: ImageIcon, keywords: ['wallpaper', 'lockscreen', 'banner', 'download', 'png'] },
  { id: 'vip-about', label: 'VIP & Admin', icon: Crown, keywords: ['vip', 'admin', 'login', 'theme', 'settings', 'language', 'mjulfaqquar'] },
];

const STORAGE_KEY_PROFILES = 'te_prime_saved_profiles';
const STORAGE_THEME_KEY = 'te_prime_theme_v1';
const STORAGE_LANG_KEY = 'te_prime_lang_v1';

const HERO_COPY: Record<AppLanguageMode, { title: string; subtitle: string }> = {
  hinglish: {
    title: 'Aapka Gaming Toolbox',
    subtitle: 'Har tool ke liye alag tab chuno — bina lambi list scroll kiye turant access karein.',
  },
  english: {
    title: 'Your Complete Gaming Toolbox',
    subtitle: 'Pick a dedicated tab for every tool — sensitivity, esports roadmap, AI coach, and custom rooms.',
  },
  hindi: {
    title: 'आपका गेमिंग टूलबॉक्स',
    subtitle: 'हर टूल के लिए अलग टैब चुनें — बिना लंबी लिस्ट स्क्रॉल किए तुरंत इस्तेमाल करें।',
  },
};

export default function App() {
  const [activeMainTab, setActiveMainTab] = useState<WorkspaceTab>('sensitivity');
  const [selectedPhone, setSelectedPhone] = useState<PhoneSpec>(PHONE_DATABASE[0]);
  const [selectedRam, setSelectedRam] = useState<number>(PHONE_DATABASE[0].defaultRam);
  const [selectedStorage, setSelectedStorage] = useState<number>(PHONE_DATABASE[0].defaultStorage);

  const [game, setGame] = useState<GameId>('freefire');
  const [ffMode, setFfMode] = useState<FreeFireMode>('cs-headshot');
  const [playstyle, setPlaystyle] = useState<Playstyle>('assaulter');
  const [fingers, setFingers] = useState<FingerSetup>('4-finger');
  const [gyro, setGyro] = useState<GyroMode>('always-on');

  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [phoneDetailInput, setPhoneDetailInput] = useState('');
  const [detectedPhoneBanner, setDetectedPhoneBanner] = useState<string | null>(null);

  const [activeProfile, setActiveProfile] = useState<SensitivityProfile>(() =>
    generateSensitivityProfile({
      phone: PHONE_DATABASE[0],
      ramGb: PHONE_DATABASE[0].defaultRam,
      storageGb: PHONE_DATABASE[0].defaultStorage,
      game: 'freefire',
      playstyle: 'assaulter',
      ffMode: 'cs-headshot',
      fingers: '4-finger',
      gyro: 'always-on',
    })
  );
  const [hasGeneratedExplicitly, setHasGeneratedExplicitly] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedSettings, setCopiedSettings] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isVideoPopupOpen, setIsVideoPopupOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<AppThemeMode>(() => {
    try {
      return (localStorage.getItem(STORAGE_THEME_KEY) as AppThemeMode) || 'amber';
    } catch {
      return 'amber';
    }
  });
  const [languageMode, setLanguageMode] = useState<AppLanguageMode>(() => {
    try {
      return (localStorage.getItem(STORAGE_LANG_KEY) as AppLanguageMode) || 'hinglish';
    } catch {
      return 'hinglish';
    }
  });

  const [savedProfiles, setSavedProfiles] = useState<SavedProfileEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROFILES);
      return raw ? (JSON.parse(raw) as SavedProfileEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (themeMode === 'red-neon') {
      document.documentElement.setAttribute('data-theme', 'red-neon');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, themeMode);
    } catch {
      // Ignore storage error
    }
  }, [themeMode]);

  const handleChangeLanguage = (lang: AppLanguageMode) => {
    setLanguageMode(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage error
    }
  };

  const searchMatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return WORKSPACE_TABS.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [globalSearch]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const copyToClipboard = async (text: string, label = 'Settings') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    showToast(`${label} clipboard me copy ho gaya!`);
  };

  const applyAutoSensitivity = (
    nextPhone: PhoneSpec,
    nextRam: number,
    nextStorage: number,
    nextGame: GameId,
    nextPlaystyle: Playstyle,
    nextFingers: FingerSetup,
    nextGyro: GyroMode,
    nextFfMode: FreeFireMode = ffMode
  ) => {
    const next = generateSensitivityProfile({
      phone: nextPhone,
      ramGb: nextRam,
      storageGb: nextStorage,
      game: nextGame,
      playstyle: nextPlaystyle,
      ffMode: nextFfMode,
      fingers: nextFingers,
      gyro: nextGyro,
    });
    setActiveProfile(next);
    setHasGeneratedExplicitly(true);
    setIsDirty(false);
  };

  const handleSelectPhone = (phone: PhoneSpec, customRam?: number, customStorage?: number) => {
    const nextRam = customRam ?? phone.defaultRam;
    const nextStorage = customStorage ?? phone.defaultStorage;
    setSelectedPhone(phone);
    setSelectedRam(nextRam);
    setSelectedStorage(nextStorage);
    applyAutoSensitivity(phone, nextRam, nextStorage, game, playstyle, fingers, gyro, ffMode);
  };

  const switchWorkspaceTab = (tab: WorkspaceTab) => {
    setActiveMainTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDeviceAndScroll = (
    phone: PhoneSpec,
    customRam?: number,
    customStorage?: number
  ) => {
    handleSelectPhone(phone, customRam, customStorage);
    showToast(`${phone.brand} ${phone.model} selected — sensitivity ready!`);
    switchWorkspaceTab('sensitivity');
  };

  const handleQuickPhoneDropdown = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const found = PHONE_DATABASE.find((p) => p.id === e.target.value);
    if (found) {
      handleSelectPhone(found);
    }
  };

  const handlePhoneDetailAutoDetect = (rawValue: string) => {
    setPhoneDetailInput(rawValue);
    const parsed = parsePhoneDetailsText(rawValue);
    if (!parsed) {
      setDetectedPhoneBanner(null);
      return;
    }
    setSelectedPhone(parsed.phone);
    setSelectedRam(parsed.ramGb);
    setSelectedStorage(parsed.storageGb);
    setDetectedPhoneBanner(parsed.detectedSummary);
    applyAutoSensitivity(
      parsed.phone,
      parsed.ramGb,
      parsed.storageGb,
      game,
      playstyle,
      fingers,
      gyro,
      ffMode
    );
  };

  const handleGenerateSensitivity = () => {
    applyAutoSensitivity(
      selectedPhone,
      selectedRam,
      selectedStorage,
      game,
      playstyle,
      fingers,
      gyro,
      ffMode
    );
  };

  const handleMetricChange = (metricId: string, newValue: number) => {
    setActiveProfile((prev) => ({
      ...prev,
      metrics: prev.metrics.map((m) => (m.id === metricId ? { ...m, value: newValue } : m)),
    }));
  };

  const handleCopySettings = () => {
    const formatted = formatProfileForCopy(activeProfile);
    copyToClipboard(formatted, 'Sensitivity Settings');
    setCopiedSettings(true);
    setTimeout(() => setCopiedSettings(false), 2000);
  };

  const handleSaveProfile = () => {
    const entry: SavedProfileEntry = {
      id: `${Date.now()}`,
      name: `${activeProfile.deviceLabel} · ${activeProfile.ramGb}GB/${formatStorageLabel(activeProfile.storageGb)}`,
      profile: activeProfile,
    };
    const next = [entry, ...savedProfiles].slice(0, 8);
    setSavedProfiles(next);
    try {
      localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    showToast('Profile Saved Profiles me add ho gaya!');
  };

  const handleDeleteProfile = (id: string) => {
    const next = savedProfiles.filter((item) => item.id !== id);
    setSavedProfiles(next);
    try {
      localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLoadSavedProfile = (entry: SavedProfileEntry) => {
    setActiveProfile(entry.profile);
    setHasGeneratedExplicitly(true);
    setIsDirty(false);
    showToast(`${entry.profile.gameLabel} profile load ho gaya!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyRusherSensitivity = (combo: FFComboPreset) => {
    setGame('freefire');
    const base = generateSensitivityProfile({
      phone: selectedPhone,
      ramGb: selectedRam,
      storageGb: selectedStorage,
      game: 'freefire',
      playstyle: combo.roleTag === 'Sniper Support' ? 'sniper' : 'assaulter',
      fingers,
      gyro,
    });

    const syncedMetrics = base.metrics.map((m) => {
      if (m.id === 'ff-general') return { ...m, value: combo.rusherSensitivity.general };
      if (m.id === 'ff-red-dot') return { ...m, value: combo.rusherSensitivity.redDot };
      if (m.id === 'ff-2x') return { ...m, value: combo.rusherSensitivity.scope2x };
      if (m.id === 'ff-4x') return { ...m, value: combo.rusherSensitivity.scope4x };
      if (m.id === 'ff-sniper') return { ...m, value: combo.rusherSensitivity.sniper };
      if (m.id === 'ff-freelook') return { ...m, value: combo.rusherSensitivity.freeLook };
      return m;
    });

    setActiveProfile({
      ...base,
      fireButtonSize: combo.rusherSensitivity.fireButton,
      tuningNote: `${combo.title} (${combo.activeCharacter} + ${combo.passiveCharacters.join(' + ')}) ke liye Rusher sensitivity active hai.`,
      metrics: syncedMetrics,
    });
    setHasGeneratedExplicitly(true);
    setIsDirty(false);
    showToast(`${combo.title} sensitivity load ho gayi!`);
    switchWorkspaceTab('sensitivity');
  };

  const handleApplyVipPreset = (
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
  ) => {
    setGame('freefire');
    const base = generateSensitivityProfile({
      phone: selectedPhone,
      ramGb: selectedRam,
      storageGb: selectedStorage,
      game: 'freefire',
      playstyle: 'assaulter',
      fingers,
      gyro,
    });

    const syncedMetrics = base.metrics.map((m) => {
      if (m.id === 'ff-general') return { ...m, value: values.general };
      if (m.id === 'ff-red-dot') return { ...m, value: values.redDot };
      if (m.id === 'ff-2x') return { ...m, value: values.scope2x };
      if (m.id === 'ff-4x') return { ...m, value: values.scope4x };
      if (m.id === 'ff-sniper') return { ...m, value: values.sniper };
      if (m.id === 'ff-freelook') return { ...m, value: values.freeLook };
      return m;
    });

    setActiveProfile({
      ...base,
      fireButtonSize: values.fireButton,
      tuningNote: `${presetName} — VIP Prime Pro tuning aapke ${selectedPhone.brand} ${selectedPhone.model} par active hai.`,
      metrics: syncedMetrics,
    });
    setHasGeneratedExplicitly(true);
    setIsDirty(false);
    showToast(`${presetName} load ho gaya!`);
    switchWorkspaceTab('sensitivity');
  };

  const handleApplyFingerFromHud = (nextFingers: FingerSetup) => {
    setFingers(nextFingers);
    applyAutoSensitivity(
      selectedPhone,
      selectedRam,
      selectedStorage,
      game,
      playstyle,
      nextFingers,
      gyro
    );
    showToast(`${nextFingers.toUpperCase()} HUD layout sensitivity par apply ho gaya!`);
    switchWorkspaceTab('sensitivity');
  };

  const handleApplyLibraryPreset = (preset: {
    title: string;
    game: GameId;
    playstyle: Playstyle;
    ffMode: FreeFireMode;
    fingers: FingerSetup;
    values: ProLibraryPreset['values'];
  }) => {
    setGame(preset.game);
    setPlaystyle(preset.playstyle);
    setFfMode(preset.ffMode);
    setFingers(preset.fingers);

    const base = generateSensitivityProfile({
      phone: selectedPhone,
      ramGb: selectedRam,
      storageGb: selectedStorage,
      game: preset.game,
      playstyle: preset.playstyle,
      ffMode: preset.ffMode,
      fingers: preset.fingers,
      gyro,
    });

    const syncedMetrics = base.metrics.map((m) => {
      if (m.id.includes('general') || m.id.includes('tpp')) return { ...m, value: preset.values.general };
      if (m.id.includes('red-dot') || m.id.includes('reddot')) return { ...m, value: preset.values.redDot };
      if (m.id.includes('2x')) return { ...m, value: preset.values.scope2x };
      if (m.id.includes('4x')) return { ...m, value: preset.values.scope4x };
      if (m.id.includes('sniper') || m.id.includes('awm')) return { ...m, value: preset.values.sniper };
      if (m.id.includes('freelook')) return { ...m, value: preset.values.freeLook };
      return m;
    });

    setActiveProfile({
      ...base,
      fireButtonSize: preset.values.fireButton,
      tuningNote: `${preset.title} — Pro Library Preset aapke ${selectedPhone.brand} ${selectedPhone.model} par active hai.`,
      metrics: syncedMetrics,
    });
    setHasGeneratedExplicitly(true);
    setIsDirty(false);
    showToast(`${preset.title} apply ho gaya!`);
    switchWorkspaceTab('sensitivity');
  };

  const handleAutoConfigureSmartSetup = () => {
    const smartFingers: FingerSetup =
      selectedPhone.screenInches >= 6.6 && selectedPhone.refreshRate >= 90
        ? '4-finger'
        : selectedPhone.refreshRate >= 90
        ? '3-finger'
        : '2-finger';
    const smartMode: FreeFireMode =
      selectedPhone.touchSampling >= 300 ? 'cs-headshot' : 'rusher';
    setGame('freefire');
    setPlaystyle('assaulter');
    setFfMode(smartMode);
    setFingers(smartFingers);
    applyAutoSensitivity(
      selectedPhone,
      selectedRam,
      selectedStorage,
      'freefire',
      'assaulter',
      smartFingers,
      gyro,
      smartMode
    );
    showToast(
      `Smart Auto-Tune Active: ${smartFingers.toUpperCase()} + ${smartMode === 'cs-headshot' ? 'CS Headshot' : 'Pro Rusher'}`
    );
    switchWorkspaceTab('sensitivity');
  };

  const primaryGeneralValue = useMemo(() => {
    const first: SensitivityMetric | undefined = activeProfile.metrics[0];
    return first ? first.value : 150;
  }, [activeProfile.metrics]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F3F5F8] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0B0E14]/90 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => switchWorkspaceTab('sensitivity')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-left"
          >
            TE Prime Gaming
          </button>

          {/* Zone 2: 5 concise single-line nav links switching tabs */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => switchWorkspaceTab('sensitivity')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                activeMainTab === 'sensitivity' ? 'text-amber-400' : ''
              }`}
            >
              Sensitivity
            </button>
            <button
              type="button"
              onClick={() => switchWorkspaceTab('characters')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                activeMainTab === 'characters' ? 'text-amber-400' : ''
              }`}
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => switchWorkspaceTab('hud-training')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                activeMainTab === 'hud-training' ? 'text-amber-400' : ''
              }`}
            >
              HUD &amp; Drills
            </button>
            <button
              type="button"
              onClick={() => switchWorkspaceTab('tournaments')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                activeMainTab === 'tournaments' ? 'text-amber-400' : ''
              }`}
            >
              Tournaments
            </button>
            <button
              type="button"
              onClick={() => switchWorkspaceTab('vip-about')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 ${
                activeMainTab === 'vip-about' ? 'text-amber-400' : ''
              }`}
            >
              VIP &amp; Admin
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsPhoneModalOpen(true)}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-4 h-4" />
              <span>Phone Select Karo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="toolbox" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-10 space-y-6">
        {/* Hero / Toolbox Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-mono-tabular text-amber-400 font-semibold tracking-wide">
              App Nickname: Tool Fire RG
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight text-balance">
              {HERO_COPY[languageMode].title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              {HERO_COPY[languageMode].subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-400 font-mono-tabular">
              <span>{selectedPhone.brand} {selectedPhone.model}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedRam} GB RAM</span>
              <span aria-hidden="true">·</span>
              <span>{formatStorageLabel(selectedStorage)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsVideoPopupOpen(true)}
                className="h-9 px-3 rounded-lg bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Youtube className="w-3.5 h-3.5" />
                <span>Check Out New Video</span>
              </button>

              {/* Search Everything Quick-Jump */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search tool (FFIC, AI, Gloo, DPI, Wheel)..."
                  aria-label="Search toolbox features"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
                {searchMatches.length > 0 && (
                  <div className="absolute left-0 right-0 top-10 z-30 bg-[#121722] border border-slate-700 rounded-xl shadow-2xl p-1.5 space-y-1 max-h-60 overflow-y-auto">
                    {searchMatches.map((m) => {
                      const MIcon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            switchWorkspaceTab(m.id);
                            setGlobalSearch('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-amber-500 hover:text-slate-950 text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors"
                        >
                          <MIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Feature Tabs Bar (1 Tab per Tool — Zero Long Scrolling) */}
        <div
          role="tablist"
          aria-label="TE Prime Gaming Features"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMainTab(tab.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                    : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Sensitivity Generator & Saved Profiles */}
        {activeMainTab === 'sensitivity' && (
          <>
            <section
              id="sensitivity-builder"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
            >
          {/* Left Column: Configurator ("Apni Sensitivity Banao") */}
          <div className="lg:col-span-5 bg-[#121722] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                    Apni Sensitivity Banao
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                    Apne Phone Ke Hisaab Se Settings Chuno.
                  </p>
                </div>
                <Sliders className="w-5 h-5 text-amber-400 shrink-0" />
              </div>

              {/* Smart Phone Detail Auto-Sensitivity Input */}
              <div className="space-y-2">
                <label
                  htmlFor="smart-phone-detail"
                  className="block text-sm font-medium text-slate-200"
                >
                  Apne Phone Ki Detail Likho (Apne Aap Sensitivity Banegi)
                </label>
                <input
                  id="smart-phone-detail"
                  type="text"
                  value={phoneDetailInput}
                  onChange={(e) => handlePhoneDetailAutoDetect(e.target.value)}
                  placeholder="Jaise: Redmi Note 12 6GB 128GB 120Hz ya Vivo T3 8/256"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
                {detectedPhoneBanner && (
                  <div className="text-xs text-emerald-400 font-mono-tabular">
                    Auto-Detected & Ready: {detectedPhoneBanner}
                  </div>
                )}
              </div>

              {/* Device Select Block */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="quick-phone-select"
                    className="text-sm font-medium text-slate-200"
                  >
                    Device Select Karo
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsPhoneModalOpen(true)}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
                  >
                    Phone Select Karo →
                  </button>
                </div>

                <div className="relative">
                  <select
                    id="quick-phone-select"
                    value={
                      PHONE_DATABASE.some((p) => p.id === selectedPhone.id)
                        ? selectedPhone.id
                        : 'custom'
                    }
                    onChange={handleQuickPhoneDropdown}
                    className="w-full h-12 pl-4 pr-10 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-sm font-medium appearance-none focus:outline-none focus:border-amber-500"
                  >
                    {!PHONE_DATABASE.some((p) => p.id === selectedPhone.id) && (
                      <option value="custom">
                        {selectedPhone.brand} {selectedPhone.model} (Custom)
                      </option>
                    )}
                    {PHONE_DATABASE.map((phone) => (
                      <option key={phone.id} value={phone.id}>
                        {phone.brand} {phone.model} ({phone.refreshRate}Hz)
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tabular">
                  <span>{selectedPhone.chipset}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedPhone.refreshRate}Hz Display</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedPhone.touchSampling}Hz Touch</span>
                </div>
              </div>

              {/* RAM Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200 flex items-center gap-1.5">
                    <MemoryStick className="w-4 h-4 text-amber-400" />
                    <span>Phone RAM Chuno</span>
                  </span>
                  <span className="text-xs text-slate-400 font-mono-tabular">
                    Selected: {selectedRam} GB
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
                  {ALL_RAM_OPTIONS.map((ram) => {
                    const isNative = selectedPhone.ramOptions.includes(ram);
                    const isSelected = selectedRam === ram;
                    return (
                      <button
                        key={ram}
                        type="button"
                        onClick={() => {
                          setSelectedRam(ram);
                          applyAutoSensitivity(
                            selectedPhone,
                            ram,
                            selectedStorage,
                            game,
                            playstyle,
                            fingers,
                            gyro
                          );
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular border transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                            : isNative
                            ? 'bg-[#171E2C] text-white border-slate-600 hover:border-amber-400'
                            : 'bg-[#0B0E14] text-slate-400 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {ram} GB
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200 flex items-center gap-1.5">
                    <HardDrive className="w-4 h-4 text-amber-400" />
                    <span>Phone Storage Chuno</span>
                  </span>
                  <span className="text-xs text-slate-400 font-mono-tabular">
                    Selected: {formatStorageLabel(selectedStorage)}
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                  {ALL_STORAGE_OPTIONS.map((storage) => {
                    const isNative = selectedPhone.storageOptions.includes(storage);
                    const isSelected = selectedStorage === storage;
                    return (
                      <button
                        key={storage}
                        type="button"
                        onClick={() => {
                          setSelectedStorage(storage);
                          applyAutoSensitivity(
                            selectedPhone,
                            selectedRam,
                            storage,
                            game,
                            playstyle,
                            fingers,
                            gyro
                          );
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular border transition-colors whitespace-nowrap ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                            : isNative
                            ? 'bg-[#171E2C] text-white border-slate-600 hover:border-amber-400'
                            : 'bg-[#0B0E14] text-slate-400 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {formatStorageLabel(storage)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Game Selector */}
              <div className="space-y-2">
                <div className="text-sm font-medium text-slate-200">Game Chuno</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'freefire', label: 'Free Fire MAX' },
                      { id: 'bgmi', label: 'BGMI / PUBG' },
                      { id: 'codm', label: 'COD Mobile' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setGame(item.id);
                        applyAutoSensitivity(
                          selectedPhone,
                          selectedRam,
                          selectedStorage,
                          item.id,
                          playstyle,
                          fingers,
                          gyro
                        );
                      }}
                      className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap truncate ${
                        game === item.id
                          ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                          : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Free Fire Specific Mode Tabs (Sniper, CS Custom Headshot, BR Rank, CS Body Shot) */}
              {game === 'freefire' && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-200">
                    Free Fire Mode Chuno (Low Recoil)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'cs-headshot', label: 'CS Custom Headshot' },
                        { id: 'sniper', label: 'Sniper Sensitivity' },
                        { id: 'br-rank', label: 'BR Rank' },
                        { id: 'cs-bodyshot', label: 'CS Body Shot' },
                        { id: 'rusher', label: 'Pro Rusher' },
                      ] as const
                    ).map((modeItem) => (
                      <button
                        key={modeItem.id}
                        type="button"
                        onClick={() => {
                          setFfMode(modeItem.id);
                          const nextPlaystyle: Playstyle =
                            modeItem.id === 'sniper'
                              ? 'sniper'
                              : modeItem.id === 'br-rank' || modeItem.id === 'cs-bodyshot'
                              ? 'balanced'
                              : 'assaulter';
                          setPlaystyle(nextPlaystyle);
                          applyAutoSensitivity(
                            selectedPhone,
                            selectedRam,
                            selectedStorage,
                            game,
                            nextPlaystyle,
                            fingers,
                            gyro,
                            modeItem.id
                          );
                        }}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap truncate ${
                          ffMode === modeItem.id
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500 font-semibold'
                            : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {modeItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Playstyle + Finger Setup + Gyro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-200">Playstyle</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'assaulter', label: 'Rush' },
                        { id: 'balanced', label: 'Balanced' },
                        { id: 'sniper', label: 'Sniper' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPlaystyle(item.id);
                          applyAutoSensitivity(
                            selectedPhone,
                            selectedRam,
                            selectedStorage,
                            game,
                            item.id,
                            fingers,
                            gyro
                          );
                        }}
                        className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          playstyle === item.id
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500'
                            : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-200">Finger Setup</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: '2-finger', label: '2F' },
                        { id: '3-finger', label: '3F' },
                        { id: '4-finger', label: '4F' },
                        { id: '5-finger', label: '5F' },
                        { id: '6-finger', label: '6F' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setFingers(item.id);
                          applyAutoSensitivity(
                            selectedPhone,
                            selectedRam,
                            selectedStorage,
                            game,
                            playstyle,
                            item.id,
                            gyro
                          );
                        }}
                        className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-mono-tabular font-medium border transition-colors whitespace-nowrap ${
                          fingers === item.id
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500'
                            : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {game !== 'freefire' && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-200">Gyroscope Mode</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'always-on', label: 'Always On' },
                        { id: 'scope-on', label: 'Scope On' },
                        { id: 'off', label: 'Gyro Off' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setGyro(item.id);
                          applyAutoSensitivity(
                            selectedPhone,
                            selectedRam,
                            selectedStorage,
                            game,
                            playstyle,
                            fingers,
                            item.id
                          );
                        }}
                        className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          gyro === item.id
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500'
                            : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Primary CTA Button */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleGenerateSensitivity}
                className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-bold text-base transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Zap className="w-5 h-5" />
                <span>Generate Sensitivity</span>
              </button>
              {isDirty && (
                <p className="text-xs text-amber-400 text-center">
                  Settings change hui hain — update karne ke liye Generate Sensitivity dabayein.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Live Results & Fine-Tuning */}
          <div className="lg:col-span-7 bg-[#121722] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Ready Message Banner */}
              <div
                className={`rounded-xl px-4 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  hasGeneratedExplicitly && !isDirty
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                    : 'bg-[#0B0E14] border-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      hasGeneratedExplicitly && !isDirty
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  <div>
                    <div className="text-sm sm:text-base font-semibold text-white">
                      Aapki Sensitivity Ready Hai!
                    </div>
                    <div className="text-xs text-slate-400">
                      {activeProfile.gameLabel} · {activeProfile.deviceLabel} ·{' '}
                      {activeProfile.ramGb} GB RAM / {formatStorageLabel(activeProfile.storageGb)}
                    </div>
                  </div>
                </div>

                <div className="text-xs font-mono-tabular text-slate-400 shrink-0">
                  Generated {activeProfile.generatedAt}
                </div>
              </div>

              {/* 4-column Optimization Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-400">Graphics</div>
                  <div className="text-sm font-semibold text-white mt-0.5 truncate">
                    {activeProfile.graphicsPreset}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-400">FPS Target</div>
                  <div className="text-sm font-semibold text-amber-400 font-mono-tabular mt-0.5 truncate">
                    {activeProfile.fpsTarget}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-400">DPI / Pointer</div>
                  <div className="text-sm font-semibold text-white font-mono-tabular mt-0.5 truncate">
                    {activeProfile.recommendedDpi}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-400">
                    {activeProfile.fireButtonSize ? 'Fire Button' : 'Aim Stability'}
                  </div>
                  <div className="text-sm font-semibold text-white font-mono-tabular mt-0.5 truncate">
                    {activeProfile.fireButtonSize ?? `${activeProfile.stabilityScore}% Tuned`}
                  </div>
                </div>
              </div>

              {/* Device / RAM / Storage Optimization Note + Headshot & Headset Report */}
              <div className="bg-[#0B0E14] border border-slate-800/90 rounded-xl px-4 py-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                  <span className="text-amber-400 font-semibold">
                    {activeProfile.ffModeLabel} · {activeProfile.headshotRateEstimate}
                  </span>
                  <span className="text-emerald-400 font-medium">
                    {activeProfile.recoilControlSummary}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeProfile.tuningNote}
                </p>
                <p className="text-xs text-slate-400">
                  {activeProfile.headsetAudioTip}
                </p>
              </div>

              {/* Sensitivity Table with Live Fine-Tune Sliders */}
              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#0B0E14] overflow-hidden">
                {activeProfile.metrics.map((metric) => (
                  <div
                    key={metric.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6"
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-3 min-w-[200px]">
                      <div>
                        <div className="text-sm font-medium text-white">{metric.label}</div>
                        <div className="text-[11px] text-slate-500">{metric.group}</div>
                      </div>
                      <span className="sm:hidden text-base font-bold text-amber-400 font-mono-tabular">
                        {metric.value}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 flex-1 max-w-md">
                      <input
                        type="range"
                        min={0}
                        max={metric.max}
                        value={metric.value}
                        onChange={(e) => handleMetricChange(metric.id, Number(e.target.value))}
                        aria-label={`${metric.label} sensitivity slider`}
                        className="prime-slider w-full"
                      />
                      <span className="hidden sm:inline-block w-12 text-right text-base font-bold text-amber-400 font-mono-tabular shrink-0">
                        {metric.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons Footer */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Bookmark className="w-4 h-4 text-amber-400" />
                  <span>Save Profile</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateSensitivity}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B0E14] hover:bg-slate-800 text-slate-300 border border-slate-800 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopySettings}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {copiedSettings ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Settings Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Settings</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

            {/* Saved Profiles Section inside Sensitivity Tab */}
            <section
              id="saved-profiles"
              className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white tracking-tight">
                    Saved Sensitivity Profiles
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Apne phone ke alag-alag games ke liye save kiye gaye presets yahan milenge.
                  </p>
                </div>
                <div className="text-xs text-slate-400 font-mono-tabular">
                  {savedProfiles.length} Saved
                </div>
              </div>

              {savedProfiles.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-slate-800 rounded-xl bg-[#0B0E14] space-y-3 px-4">
                  <p className="text-sm text-slate-300">
                    Abhi koi profile save nahi hai. Upar apni sensitivity banakar &quot;Save Profile&quot; par click karein.
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
                  >
                    Current Setup Save Karein
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedProfiles.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs text-amber-400 font-medium">
                          {entry.profile.gameLabel}
                        </div>
                        <div className="text-base font-semibold text-white mt-0.5 truncate">
                          {entry.name}
                        </div>
                        <div className="text-xs text-slate-400 font-mono-tabular mt-1">
                          {entry.profile.graphicsPreset} · {entry.profile.fpsTarget}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedProfile(entry)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                        >
                          Load Setup
                        </button>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(formatProfileForCopy(entry.profile), 'Saved Profile')
                            }
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProfile(entry.id)}
                            aria-label="Delete saved profile"
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* TAB 2: Free Fire Character Skills & Rusher Combos */}
        {activeMainTab === 'characters' && (
          <CharacterComboSection
            onApplyRusherSensitivity={handleApplyRusherSensitivity}
            onCopyText={copyToClipboard}
          />
        )}

        {/* TAB 3: Headshot Training Drills, 2-5 Finger HUD Layouts & FPS/Lag/Battery Guide */}
        {activeMainTab === 'hud-training' && (
          <ProTrainingAndHudHub
            selectedPhone={selectedPhone}
            selectedRam={selectedRam}
            activeFingers={fingers}
            onApplyFingerSetup={handleApplyFingerFromHud}
            onOpenNewVideoPopup={() => setIsVideoPopupOpen(true)}
          />
        )}

        {/* TAB 4: Bermuda Zone Rotation & Resource Map Strategy */}
        {activeMainTab === 'map-strategy' && (
          <BermudaMapStrategySection onCopyText={copyToClipboard} />
        )}

        {/* TAB 5: Pro Sensitivity Library & Smart Device Finder */}
        {activeMainTab === 'pro-library' && (
          <ProLibraryAndFinder
            selectedPhone={selectedPhone}
            selectedRam={selectedRam}
            selectedStorage={selectedStorage}
            activeProfile={activeProfile}
            onApplyLibraryPreset={handleApplyLibraryPreset}
            onSelectDeviceAndScroll={handleSelectDeviceAndScroll}
            onAutoConfigureSmartSetup={handleAutoConfigureSmartSetup}
            onCopyText={copyToClipboard}
          />
        )}

        {/* TAB 6: World Devices Full Checker & Headshot/Headset Report */}
        {activeMainTab === 'device-checker' && (
          <DeviceFullInspector
            selectedPhone={selectedPhone}
            onSelectDeviceAndScroll={handleSelectDeviceAndScroll}
          />
        )}

        {/* TAB 7: Interactive Aim Training Arena */}
        {activeMainTab === 'aim-arena' && (
          <AimTesterPad
            generalSensitivity={primaryGeneralValue}
            deviceLabel={`${activeProfile.deviceLabel} (${activeProfile.ramGb}GB)`}
            onOpenNewVideoPopup={() => setIsVideoPopupOpen(true)}
          />
        )}

        {/* TAB 8: Gaming Stats (KD Calculator, Headshot % & Match Tracker) */}
        {activeMainTab === 'stats' && <GamingStatsSection />}

        {/* TAB: Weapons Guide, Gloo Wall Master & Offline Tips */}
        {activeMainTab === 'weapons-gloo' && (
          <WeaponsAndGlooSection onCopyText={copyToClipboard} />
        )}

        {/* TAB: Esports Roadmap (FFIC · FFWS · FFMAI), Training Academy & Daily Rewards */}
        {activeMainTab === 'academy-rewards' && (
          <AcademyAndRewardsSection
            onCopyText={copyToClipboard}
            onJumpToTab={(t) => switchWorkspaceTab(t)}
          />
        )}

        {/* TAB: TE Prime AI Coach */}
        {activeMainTab === 'ai-coach' && (
          <AiCoachSection
            deviceLabel={`${selectedPhone.brand} ${selectedPhone.model}`}
            ramGb={selectedRam}
            storageGb={selectedStorage}
            fingers={fingers}
            playstyle={playstyle}
            game={game}
            onCopyText={copyToClipboard}
          />
        )}

        {/* TAB: Pro Tools, Creator Suite & Fun Zone */}
        {activeMainTab === 'tools-fun' && (
          <ProToolsAndFunZoneSection onCopyText={copyToClipboard} />
        )}

        {/* TAB 9: Stylish Name, Clan/Guild/Studio, Bio, Logo, Avatar & Banner Studio */}
        {activeMainTab === 'studio' && (
          <NicknameStudio
            onCopyText={copyToClipboard}
            deviceLabel={`${selectedPhone.brand} ${selectedPhone.model} (${selectedPhone.refreshRate}Hz)`}
          />
        )}

        {/* TAB 10: Live Tournaments, Custom Rooms & Personal Event Notes */}
        {activeMainTab === 'tournaments' && (
          <TournamentSection onCopyText={copyToClipboard} />
        )}

        {/* TAB 11: Gaming Wallpapers, Character Lockscreens & Profile Banners */}
        {activeMainTab === 'wallpapers' && (
          <WallpaperGallerySection
            onOpenStudio={() => switchWorkspaceTab('studio')}
          />
        )}

        {/* TAB 12: VIP Unlock, Admin Control Center & About/Settings */}
        {activeMainTab === 'vip-about' && (
          <div className="space-y-8">
            <VipAndAdminSection
              onApplyVipPreset={handleApplyVipPreset}
              onCopyText={copyToClipboard}
            />
            <AboutAndSettingsSection
              activeGame={game}
              activeTheme={themeMode}
              activeLanguage={languageMode}
              onChangeTheme={(nextTheme) => {
                setThemeMode(nextTheme);
                showToast(nextTheme === 'red-neon' ? 'Red Neon Theme Active!' : 'Prime Amber Theme Active!');
              }}
              onChangeLanguage={(nextLang) => {
                handleChangeLanguage(nextLang);
                showToast(`Language ${nextLang.toUpperCase()} active!`);
              }}
              onChangeDefaultGame={(nextGame) => {
                setGame(nextGame);
                applyAutoSensitivity(
                  selectedPhone,
                  selectedRam,
                  selectedStorage,
                  nextGame,
                  playstyle,
                  fingers,
                  gyro
                );
                showToast(`Default game ${nextGame.toUpperCase()} set ho gaya!`);
              }}
              onResetLocalCaches={() => {
                try {
                  localStorage.removeItem('te_prime_match_tracker_v1');
                  localStorage.removeItem('te_prime_personal_event_v1');
                  localStorage.removeItem('te_prime_aim_challenge_best_v1');
                  localStorage.removeItem('te_prime_daily_challenges_v1');
                  localStorage.removeItem('te_prime_lag_checklist_v1');
                  localStorage.removeItem('te_prime_gloo_best_ms_v1');
                  localStorage.removeItem('te_prime_gloo_7day_v1');
                  localStorage.removeItem('te_prime_esports_roadmap_v1');
                  localStorage.removeItem('te_prime_rank_checklist_v1');
                } catch {
                  // Ignore storage errors
                }
                showToast('Local practice scores aur event notes reset ho gaye!');
              }}
            />
          </div>
        )}
      </main>

      {/* Clean Fair-Play Footer */}
      <footer className="border-t border-slate-800/80 py-6 mt-8 mb-14 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 text-center sm:text-left">
          <span>TE Prime Gaming · Play Fair · Practice Smart</span>
          <span>
            Fan-made companion toolbox — not affiliated with Garena or Free Fire. No cheats, scripts, or game-file modifications.
          </span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb Dock (<= 15% Viewport Height Cap) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0B0E14]/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => switchWorkspaceTab('sensitivity')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeMainTab === 'sensitivity' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Sensitivity</span>
        </button>
        <button
          type="button"
          onClick={() => switchWorkspaceTab('characters')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeMainTab === 'characters' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Skills</span>
        </button>
        <button
          type="button"
          onClick={() => switchWorkspaceTab('ai-coach')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeMainTab === 'ai-coach' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Coach</span>
        </button>
        <button
          type="button"
          onClick={() => switchWorkspaceTab('academy-rewards')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeMainTab === 'academy-rewards' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Esports</span>
        </button>
        <button
          type="button"
          onClick={() => switchWorkspaceTab('vip-about')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
            activeMainTab === 'vip-about' ? 'text-amber-400' : 'text-slate-300'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>VIP</span>
        </button>
      </nav>

      {/* Phone Selector Modal */}
      <PhoneSelectorModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        selectedPhone={selectedPhone}
        onSelectPhone={handleSelectPhone}
      />

      {/* Auto-Popup for Latest YouTube Video ("Check Out My New Video") */}
      <NewVideoPopupModal
        isOpen={isVideoPopupOpen}
        onOpenAuto={() => setIsVideoPopupOpen(true)}
        onClose={() => setIsVideoPopupOpen(false)}
      />

      {/* Clipboard Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm shadow-xl flex items-center gap-2"
        >
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
