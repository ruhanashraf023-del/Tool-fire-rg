import React, { useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Crosshair,
  Flame,
  Gamepad2,
  Gauge,
  Hand,
  RotateCcw,
  ShieldCheck,
  Target,
  Zap,
} from 'lucide-react';
import {
  DAILY_HEADSHOT_CHALLENGES,
  DRAG_TECHNIQUES,
  HUD_LAYOUT_GALLERY,
  HudControlNode,
  LAG_FIX_CHECKLIST,
  PERFORMANCE_GUIDES,
  PRO_PLAYER_HUD_PRESETS,
} from '../data/trainingAndHud';
import { PhoneSpec } from '../data/phones';
import { FingerSetup } from '../utils/sensitivityEngine';
import { HeadshotTechniqueFilmRoom } from './HeadshotTechniqueFilmRoom';

interface ProTrainingAndHudHubProps {
  selectedPhone: PhoneSpec;
  selectedRam: number;
  activeFingers: FingerSetup;
  onApplyFingerSetup: (fingers: FingerSetup) => void;
  onOpenNewVideoPopup?: () => void;
}

type HubTab = 'headshot' | 'hud' | 'fps';

interface DragPoint {
  x: number;
  y: number;
  t: number;
}

const STORAGE_CHALLENGES_KEY = 'te_prime_daily_challenges_v1';
const STORAGE_LAG_CHECKLIST_KEY = 'te_prime_lag_checklist_v1';
const STORAGE_CUSTOM_HUD_KEY = 'te_prime_custom_hud_v1';
const STORAGE_GAME_MODE_KEY = 'te_prime_game_mode_planner_v1';

interface GameModeConfig {
  mode: 'performance' | 'balanced' | 'battery';
  graphics: 'Smooth' | 'Standard' | 'Ultra' | 'High';
  fps: 'Normal' | 'High';
  shadow: 'Off' | 'On';
  antiAliasing: 'Off' | 'On';
  storageMode: 'Clean Cache' | 'Keep 20%+ Free' | 'Light Assets Only';
  checks: Record<string, boolean>;
}

const GAME_MODE_CHECKLIST_ITEMS = [
  { id: 'bg-cleanup', label: 'Background Apps Cleanup', hint: 'Recent apps se heavy apps (YouTube/Insta) close karein' },
  { id: 'dnd', label: 'Do Not Disturb (DND)', hint: 'Notifications & calls mute karein taaki ping/FPS drop na ho' },
  { id: 'touch-opt', label: 'Touch Optimization', hint: 'Phone Game Space me Touch Response enable aur screen dry rakhein' },
  { id: 'net-opt', label: 'Network Optimization', hint: '5GHz Wi-Fi / stable 5G use karein aur auto-updates pause karein' },
  { id: 'battery-saver', label: 'Battery Saver Mode', hint: 'Long casual play ke liye ON; custom rooms me OFF rakhein' },
  { id: 'auto-bright', label: 'Auto Brightness OFF', hint: 'Manual 65-75% brightness lock karein (no sudden dimming)' },
  { id: 'screen-rec', label: 'Screen Recording Setup', hint: '6GB+ RAM par 60FPS internal audio; <=4GB RAM par OFF rakhein' },
  { id: 'storage-c', label: 'Storage & Cache Check', hint: 'Kam se kam 10-15 GB free space aur unused map packs clean rakhein' },
];

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const FINGER_COLORS: Record<HudControlNode['finger'], string> = {
  'Left Thumb': 'bg-sky-500/20 border-sky-400 text-sky-200',
  'Right Thumb': 'bg-amber-500/25 border-amber-400 text-amber-200',
  'Left Index': 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
  'Right Index': 'bg-violet-500/20 border-violet-400 text-violet-200',
  'Left Middle': 'bg-cyan-500/20 border-cyan-400 text-cyan-200',
  'Right Middle': 'bg-rose-500/20 border-rose-400 text-rose-200',
};

export const ProTrainingAndHudHub: React.FC<ProTrainingAndHudHubProps> = ({
  selectedPhone,
  selectedRam,
  activeFingers,
  onApplyFingerSetup,
  onOpenNewVideoPopup,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('headshot');
  const [selectedDragId, setSelectedDragId] = useState<string>(DRAG_TECHNIQUES[0].id);
  const [selectedHudFinger, setSelectedHudFinger] = useState<FingerSetup>(activeFingers);
  const [selectedControlId, setSelectedControlId] = useState<string>('fire');
  const [selectedProHudId, setSelectedProHudId] = useState<string>(PRO_PLAYER_HUD_PRESETS[0].id);
  const [copiedProHud, setCopiedProHud] = useState(false);
  const [copiedCustomHud, setCopiedCustomHud] = useState(false);
  const [customHudOverrides, setCustomHudOverrides] = useState<
    Record<string, Record<string, { x: number; y: number; size: number }>>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_HUD_KEY);
      return raw
        ? (JSON.parse(raw) as Record<
            string,
            Record<string, { x: number; y: number; size: number }>
          >)
        : {};
    } catch {
      return {};
    }
  });

  // Auto-select tier based on RAM, allow user override
  const autoTierId = useMemo<'low' | 'mid' | 'flagship'>(() => {
    if (selectedRam <= 4) return 'low';
    if (selectedRam <= 8) return 'mid';
    return 'flagship';
  }, [selectedRam]);
  const [manualTierId, setManualTierId] = useState<'low' | 'mid' | 'flagship' | null>(null);
  const activeTierId = manualTierId ?? autoTierId;

  // Daily headshot challenges state
  const todayKey = getTodayKey();
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CHALLENGES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as { date: string; ids: string[] };
      return parsed.date === todayKey ? parsed.ids : [];
    } catch {
      return [];
    }
  });

  // Lag checklist state
  const [checkedLagIds, setCheckedLagIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LAG_CHECKLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Game Mode & Graphics Settings Planner state
  const [gameModeConfig, setGameModeConfig] = useState<GameModeConfig>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GAME_MODE_KEY);
      if (raw) return JSON.parse(raw) as GameModeConfig;
    } catch {
      // Ignore storage error
    }
    return {
      mode: 'performance',
      graphics: selectedRam <= 4 ? 'Smooth' : selectedRam <= 8 ? 'Standard' : 'Ultra',
      fps: 'High',
      shadow: 'Off',
      antiAliasing: 'Off',
      storageMode: selectedRam <= 4 ? 'Light Assets Only' : 'Keep 20%+ Free',
      checks: {
        'bg-cleanup': true,
        dnd: true,
        'touch-opt': true,
        'net-opt': true,
        'battery-saver': false,
        'auto-bright': true,
        'screen-rec': selectedRam >= 6,
        'storage-c': true,
      },
    };
  });
  const [copiedGameMode, setCopiedGameMode] = useState(false);

  const updateGameModeConfig = (patch: Partial<GameModeConfig>) => {
    setGameModeConfig((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_GAME_MODE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const toggleGameModeCheck = (id: string) => {
    updateGameModeConfig({
      checks: {
        ...gameModeConfig.checks,
        [id]: !gameModeConfig.checks[id],
      },
    });
  };

  const copyGameModeSummary = async () => {
    const activeChecklist = GAME_MODE_CHECKLIST_ITEMS.filter(
      (item) => gameModeConfig.checks[item.id]
    ).map((i) => `- ${i.label}`);
    const summary = [
      `TE Prime Game Mode Preset (${selectedPhone.brand} ${selectedPhone.model} · ${selectedRam}GB)`,
      `Mode: ${gameModeConfig.mode.toUpperCase()}`,
      `Graphics: ${gameModeConfig.graphics} | FPS: ${gameModeConfig.fps} | Shadow: ${gameModeConfig.shadow} | Anti-Aliasing: ${gameModeConfig.antiAliasing}`,
      `Storage Strategy: ${gameModeConfig.storageMode}`,
      `Pre-Match Checklist:`,
      ...(activeChecklist.length > 0 ? activeChecklist : ['- Standard Setup']),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedGameMode(true);
    setTimeout(() => setCopiedGameMode(false), 1800);
  };

  // Live Headshot Drag Simulator state
  const padRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTrail, setDragTrail] = useState<DragPoint[]>([]);
  const [drillResult, setDrillResult] = useState<{
    status: 'headshot' | 'body' | 'overshoot' | 'idle';
    headline: string;
    detail: string;
  }>({
    status: 'idle',
    headline: 'Neeche Fire Button se upar Head Target tak drag karein',
    detail: 'J-Drag ya Straight Drag try karein — aapki drag speed aur curve yahan check hogi.',
  });
  const [drillStats, setDrillStats] = useState({ attempts: 0, headshots: 0 });

  const activeDragTechnique = useMemo(
    () => DRAG_TECHNIQUES.find((d) => d.id === selectedDragId) ?? DRAG_TECHNIQUES[0],
    [selectedDragId]
  );

  const activeHudLayout = useMemo(
    () => HUD_LAYOUT_GALLERY.find((h) => h.id === selectedHudFinger) ?? HUD_LAYOUT_GALLERY[2],
    [selectedHudFinger]
  );

  const activePerfGuide = useMemo(
    () => PERFORMANCE_GUIDES.find((g) => g.id === activeTierId) ?? PERFORMANCE_GUIDES[1],
    [activeTierId]
  );

  const toggleChallenge = (id: string) => {
    const next = completedChallenges.includes(id)
      ? completedChallenges.filter((item) => item !== id)
      : [...completedChallenges, id];
    setCompletedChallenges(next);
    try {
      localStorage.setItem(
        STORAGE_CHALLENGES_KEY,
        JSON.stringify({ date: todayKey, ids: next })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleLagCheck = (id: string) => {
    const next = checkedLagIds.includes(id)
      ? checkedLagIds.filter((item) => item !== id)
      : [...checkedLagIds, id];
    setCheckedLagIds(next);
    try {
      localStorage.setItem(STORAGE_LAG_CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const getRelativePoint = (clientX: number, clientY: number): DragPoint | null => {
    const el = padRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y, t: performance.now() };
  };

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragTrail([pt]);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const pt = getRelativePoint(e.clientX, e.clientY);
    if (!pt) return;
    setDragTrail((prev) => [...prev.slice(-36), pt]);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (dragTrail.length < 2) {
      setDrillResult({
        status: 'body',
        headline: 'Sirf tap hua — Drag upar nahi gaya',
        detail: 'Fire button dabakar 120ms ke andar upar head zone tak kheenche.',
      });
      return;
    }

    const start = dragTrail[0];
    const end = dragTrail[dragTrail.length - 1];
    const dy = start.y - end.y; // positive means upward drag
    const dxAbs = Math.max(...dragTrail.map((p) => Math.abs(p.x - start.x)));
    const durationMs = Math.max(25, end.t - start.t);
    const speed = dy / (durationMs / 100); // % height per 100ms

    if (dy < 16) {
      setDrillStats((prev) => ({ attempts: prev.attempts + 1, headshots: prev.headshots }));
      setDrillResult({
        status: 'body',
        headline: 'Body Lock — Drag distance chhota raha',
        detail: `Sirf ${Math.round(dy)}% upar drag hua. Head tak lock karne ke liye 30%–55% smooth drag karein.`,
      });
    } else if (dy > 68 || speed > 36) {
      setDrillStats((prev) => ({ attempts: prev.attempts + 1, headshots: prev.headshots }));
      setDrillResult({
        status: 'overshoot',
        headline: 'Over-Dragged — Aim sir ke upar chala gaya',
        detail: `Speed (${speed.toFixed(1)}) thodi zyada thi ya drag zyada lamba tha. General sensitivity -5 kam karke short snap karein.`,
      });
    } else {
      const curveLabel =
        dxAbs >= 10 ? 'Clean J / U-Rotation Curve' : 'Crisp Straight Vertical Drag';
      setDrillStats((prev) => ({
        attempts: prev.attempts + 1,
        headshots: prev.headshots + 1,
      }));
      setDrillResult({
        status: 'headshot',
        headline: `Red Number Headshot! (${curveLabel})`,
        detail: `${Math.round(dy)}% vertical travel in ${Math.round(durationMs)}ms — One-tap timing bilkul pro level hai.`,
      });
    }
  };

  const headshotAccuracy =
    drillStats.attempts > 0
      ? Math.round((drillStats.headshots / drillStats.attempts) * 100)
      : 0;

  return (
    <section
      id="training-hud"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header + Segmented Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Headshot Training, HUD Layouts & FPS Performance Guide
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Drag headshot drills practice karein, 2–5 finger HUD layouts dekhein, aur apne{' '}
            {selectedPhone.brand} {selectedPhone.model} ({selectedRam} GB) ke liye lag-free FPS settings chunein.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0E14] border border-slate-800 shrink-0 overflow-x-auto">
          {(
            [
              { id: 'headshot', label: 'Headshot Drills' },
              { id: 'hud', label: 'HUD Finger Layouts' },
              { id: 'fps', label: 'FPS, Lag & Battery' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Headshot Training Guide, Practice Drill & Daily Challenges */}
      {activeTab === 'headshot' && (
        <div className="space-y-6">
          <HeadshotTechniqueFilmRoom onOpenNewVideoPopup={onOpenNewVideoPopup} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Drag Technique Coach + Daily Challenges */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="text-sm font-medium text-slate-200 flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                <span>Drag Technique Chuno</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DRAG_TECHNIQUES.map((tech) => (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => setSelectedDragId(tech.id)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                      selectedDragId === tech.id
                        ? 'bg-amber-500/15 border-amber-500 text-white'
                        : 'bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{tech.name}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{tech.range}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Drag Technique Blueprint */}
            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {activeDragTechnique.name}
                  </h3>
                  <div className="text-xs text-amber-400 mt-0.5">
                    Best Weapons: {activeDragTechnique.bestWeapons}
                  </div>
                </div>
                <span className="text-xs font-mono-tabular text-slate-400">
                  {activeDragTechnique.range}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
                  <div className="text-slate-400 font-medium">Crosshair Start Point</div>
                  <p className="text-slate-200 mt-1 leading-relaxed">
                    {activeDragTechnique.crosshairStart}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800">
                  <div className="text-slate-400 font-medium">Swipe Curve & Speed</div>
                  <p className="text-slate-200 mt-1 leading-relaxed">
                    {activeDragTechnique.speedTip}
                  </p>
                </div>
              </div>

              <ol className="space-y-2 text-xs sm:text-sm text-slate-300">
                {activeDragTechnique.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-amber-400 font-semibold shrink-0">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="pt-2 border-t border-slate-800/80 text-xs text-rose-300">
                Avoid Mistake: {activeDragTechnique.mistakeToAvoid}
              </div>
            </div>

            {/* Daily Headshot Challenges */}
            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <h3 className="text-base font-semibold text-white">
                    Daily Headshot Challenges
                  </h3>
                </div>
                <span className="text-xs font-mono-tabular text-amber-400">
                  {completedChallenges.length}/{DAILY_HEADSHOT_CHALLENGES.length} Done ({todayKey})
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      (completedChallenges.length / DAILY_HEADSHOT_CHALLENGES.length) * 100
                    }%`,
                  }}
                />
              </div>

              <div className="divide-y divide-slate-800/80">
                {DAILY_HEADSHOT_CHALLENGES.map((item) => {
                  const done = completedChallenges.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChallenge(item.id)}
                      className="w-full py-3 flex items-start justify-between gap-3 text-left hover:bg-[#121722]/60 px-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium ${
                              done ? 'text-slate-400 line-through' : 'text-white'
                            }`}
                          >
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {item.mode} · {item.duration} · {item.tip}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono-tabular text-amber-400 shrink-0">
                        {item.target}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Drag Practice Drill Pad */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-amber-400" />
                  <span>Live Drag Practice Pad</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Touch ya mouse se fire zone se upar head zone tak drag karein.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDragTrail([]);
                  setDrillStats({ attempts: 0, headshots: 0 });
                  setDrillResult({
                    status: 'idle',
                    headline: 'Neeche Fire Button se upar Head Target tak drag karein',
                    detail: 'Session reset ho gaya hai — dubara drag practice shuru karein.',
                  });
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Interactive Touch Drag Arena */}
            <div
              ref={padRef}
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
              className="relative h-[340px] w-full rounded-2xl bg-[#0B0E14] border border-slate-800 overflow-hidden select-none touch-none cursor-crosshair"
            >
              {/* Subtle Arena Grid */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />

              {/* Head Target Zone (Top) */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                <div className="w-16 h-16 rounded-full border-2 border-rose-500/80 bg-rose-500/15 flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full bg-rose-500" />
                </div>
                <span className="text-[11px] font-mono-tabular text-rose-300 mt-1.5">
                  Headshot Target Zone
                </span>
              </div>

              {/* Body Chest Reference (Middle) */}
              <div className="absolute top-36 left-1/2 -translate-x-1/2 w-12 h-16 rounded-lg border border-dashed border-slate-700 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] text-slate-500">Chest</span>
              </div>

              {/* Guided Technique Curve SVG */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {activeDragTechnique.swipeShape === 'j-drag' && (
                  <path
                    d="M 55 78 Q 68 84 62 60 T 50 22"
                    fill="none"
                    stroke="rgba(245, 158, 11, 0.35)"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                )}
                {activeDragTechnique.swipeShape === 'straight' && (
                  <path
                    d="M 50 78 L 50 22"
                    fill="none"
                    stroke="rgba(245, 158, 11, 0.35)"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                )}
                {activeDragTechnique.swipeShape === 'u-rotation' && (
                  <path
                    d="M 50 78 Q 74 78 68 55 T 50 22"
                    fill="none"
                    stroke="rgba(245, 158, 11, 0.35)"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                )}

                {dragTrail.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={dragTrail.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                )}
              </svg>

              {/* Fire Button Start Origin (Bottom) */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                <div className="w-16 h-16 rounded-full border-2 border-amber-500 bg-amber-500/20 flex items-center justify-center text-xs font-semibold text-amber-300">
                  FIRE
                </div>
                <span className="text-[11px] text-slate-400 mt-1">
                  Yahan se upar drag karein
                </span>
              </div>
            </div>

            {/* Feedback & Accuracy Stats */}
            <div
              className={`p-4 rounded-xl border space-y-1.5 ${
                drillResult.status === 'headshot'
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : drillResult.status === 'overshoot'
                  ? 'bg-amber-500/10 border-amber-500/40'
                  : 'bg-[#0B0E14] border-slate-800'
              }`}
            >
              <div className="text-sm font-semibold text-white">{drillResult.headline}</div>
              <p className="text-xs text-slate-300">{drillResult.detail}</p>
            </div>

            <div className="grid grid-cols-3 border border-slate-800 rounded-xl bg-[#0B0E14] divide-x divide-slate-800 text-center">
              <div className="p-3">
                <div className="text-[11px] text-slate-400">Drags</div>
                <div className="text-base font-bold text-white font-mono-tabular mt-0.5">
                  {drillStats.attempts}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-slate-400">Headshots</div>
                <div className="text-base font-bold text-emerald-400 font-mono-tabular mt-0.5">
                  {drillStats.headshots}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-slate-400">Head Rate</div>
                <div className="text-base font-bold text-amber-400 font-mono-tabular mt-0.5">
                  {headshotAccuracy}%
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* TAB 2: HUD Layout Gallery (2, 3, 4, 5, 6 Finger Guides + Custom HUD Creator) */}
      {activeTab === 'hud' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full lg:w-auto">
              {HUD_LAYOUT_GALLERY.map((hud) => (
                <button
                  key={hud.id}
                  type="button"
                  onClick={() => {
                    setSelectedHudFinger(hud.id);
                    setSelectedControlId('fire');
                  }}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedHudFinger === hud.id
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-[#0B0E14] text-slate-200 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {hud.id.replace('-', ' ').toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onApplyFingerSetup(activeHudLayout.id)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Zap className="w-4 h-4" />
              <span>Sensitivity Par {activeHudLayout.id.toUpperCase()} Apply Karein</span>
            </button>
          </div>

          {(() => {
            const layoutOverrides = customHudOverrides[activeHudLayout.id] ?? {};
            const mergedControls = activeHudLayout.controls.map((node) => {
              const ov = layoutOverrides[node.id];
              return ov ? { ...node, x: ov.x, y: ov.y, size: ov.size } : node;
            });
            const activeCtrl =
              mergedControls.find((c) => c.id === selectedControlId) ?? mergedControls[0];

            const updateActiveControl = (patch: Partial<{ x: number; y: number; size: number }>) => {
              const nextOverrides = {
                ...customHudOverrides,
                [activeHudLayout.id]: {
                  ...layoutOverrides,
                  [activeCtrl.id]: {
                    x: patch.x ?? activeCtrl.x,
                    y: patch.y ?? activeCtrl.y,
                    size: patch.size ?? activeCtrl.size,
                  },
                },
              };
              setCustomHudOverrides(nextOverrides);
              try {
                localStorage.setItem(STORAGE_CUSTOM_HUD_KEY, JSON.stringify(nextOverrides));
              } catch {
                // Ignore storage quota errors
              }
            };

            const resetCurrentHud = () => {
              const nextOverrides = { ...customHudOverrides };
              delete nextOverrides[activeHudLayout.id];
              setCustomHudOverrides(nextOverrides);
              try {
                localStorage.setItem(STORAGE_CUSTOM_HUD_KEY, JSON.stringify(nextOverrides));
              } catch {
                // Ignore storage quota errors
              }
            };

            const shareCustomHud = async () => {
              const lines = [
                `TE Prime Custom HUD (${activeHudLayout.title})`,
                ...mergedControls.map(
                  (c) => `${c.label} (${c.finger}): X ${c.x}% · Y ${c.y}% · Size ${c.size * 3}%`
                ),
              ].join('\n');
              try {
                await navigator.clipboard.writeText(lines);
              } catch {
                const ta = document.createElement('textarea');
                ta.value = lines;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
              }
              setCopiedCustomHud(true);
              setTimeout(() => setCopiedCustomHud(false), 1800);
            };

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Visual Interactive Landscape HUD Blueprint */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="relative w-full aspect-[16/9] rounded-2xl bg-[#0B0E14] border-2 border-slate-700 overflow-hidden shadow-inner">
                    {/* Speaker Notch & Crosshair */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-16 bg-slate-700 rounded-r" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 border border-slate-700/70 rounded-full flex items-center justify-center pointer-events-none">
                      <div className="w-1 h-1 rounded-full bg-amber-400" />
                    </div>

                    {/* Top Mini HUD Info */}
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[11px] font-mono-tabular text-slate-500 pointer-events-none">
                      {activeHudLayout.title} · Tap any button to customize
                    </div>

                    {/* Interactive Control Nodes */}
                    {mergedControls.map((node) => {
                      const isFocused = selectedControlId === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedControlId(node.id)}
                          style={{
                            left: `${node.x}%`,
                            top: `${node.y}%`,
                            width: `${Math.max(40, node.size * 3.6)}px`,
                            height: `${Math.max(40, node.size * 3.6)}px`,
                          }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border text-[11px] font-semibold flex flex-col items-center justify-center transition-transform ${
                            FINGER_COLORS[node.finger]
                          } ${isFocused ? 'ring-2 ring-white scale-110 z-10' : 'hover:scale-105'}`}
                        >
                          <span>{node.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Finger Legend */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    {(Object.keys(FINGER_COLORS) as HudControlNode['finger'][]).map((fingerName) => (
                      <span key={fingerName} className="flex items-center gap-1.5">
                        <span
                          className={`inline-block w-3 h-3 rounded-full border ${FINGER_COLORS[fingerName]}`}
                        />
                        <span>{fingerName}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Custom HUD Creator & Placement Tips */}
                <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
                  <div className="border-b border-slate-800/80 pb-3">
                    <div className="text-xs text-amber-400 font-medium">
                      {activeHudLayout.difficulty} · Fire Size {activeHudLayout.fireButtonSize}
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">{activeHudLayout.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{activeHudLayout.bestFor}</p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-slate-400 flex items-center gap-1.5">
                        <Hand className="w-3.5 h-3.5 text-amber-400" />
                        <span>Custom HUD Creator</span>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-amber-400">
                        {activeCtrl.label} ({activeCtrl.finger})
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <label className="block space-y-1">
                        <div className="flex justify-between text-slate-300 font-mono-tabular">
                          <span>Horizontal (X)</span>
                          <span>{activeCtrl.x}%</span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={92}
                          value={activeCtrl.x}
                          onChange={(e) => updateActiveControl({ x: Number(e.target.value) })}
                          className="prime-slider w-full"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between text-slate-300 font-mono-tabular">
                          <span>Vertical (Y)</span>
                          <span>{activeCtrl.y}%</span>
                        </div>
                        <input
                          type="range"
                          min={14}
                          max={88}
                          value={activeCtrl.y}
                          onChange={(e) => updateActiveControl({ y: Number(e.target.value) })}
                          className="prime-slider w-full"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between text-slate-300 font-mono-tabular">
                          <span>Button Size</span>
                          <span>{activeCtrl.size * 3}%</span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={24}
                          value={activeCtrl.size}
                          onChange={(e) => updateActiveControl({ size: Number(e.target.value) })}
                          className="prime-slider w-full"
                        />
                      </label>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={shareCustomHud}
                        className="flex-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {copiedCustomHud ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>HUD Saved &amp; Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Save &amp; Share HUD</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={resetCurrentHud}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeHudLayout.ergonomicsNote}
                  </p>

                  <ul className="space-y-2 text-xs text-slate-300">
                    {activeHudLayout.strengths.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <Gamepad2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()}

          {/* Pro Player HUD Layouts Section */}
          <div className="pt-6 border-t border-slate-800/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-white">Pro Player HUD Layouts</h3>
                <p className="text-xs text-slate-400">
                  Esports players ke tested button sizes aur finger roles ek click mein load ya copy karein.
                </p>
              </div>
              <span className="text-xs text-amber-400 font-mono-tabular">
                {PRO_PLAYER_HUD_PRESETS.length} Pro Templates
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PRO_PLAYER_HUD_PRESETS.map((preset) => {
                const isActive = selectedProHudId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedProHudId(preset.id);
                      setSelectedHudFinger(preset.fingerSetup);
                    }}
                    className={`text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                      isActive
                        ? 'bg-amber-500/15 border-amber-500'
                        : 'bg-[#0B0E14] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs text-amber-400 font-mono-tabular">
                      {preset.fingerSetup.toUpperCase()} · Fire {preset.fireButtonPercent}
                    </div>
                    <div className="text-sm font-semibold text-white">{preset.proName}</div>
                    <div className="text-[11px] text-slate-400">{preset.archetype}</div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const activeProPreset =
                PRO_PLAYER_HUD_PRESETS.find((p) => p.id === selectedProHudId) ??
                PRO_PLAYER_HUD_PRESETS[0];

              const handleCopyProHud = async () => {
                try {
                  await navigator.clipboard.writeText(activeProPreset.hudSummaryText);
                } catch {
                  const ta = document.createElement('textarea');
                  ta.value = activeProPreset.hudSummaryText;
                  ta.style.position = 'fixed';
                  ta.style.opacity = '0';
                  document.body.appendChild(ta);
                  ta.select();
                  document.execCommand('copy');
                  document.body.removeChild(ta);
                }
                setCopiedProHud(true);
                setTimeout(() => setCopiedProHud(false), 1800);
              };

              return (
                <div className="p-4 sm:p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {activeProPreset.proName} — {activeProPreset.weaponFocus}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{activeProPreset.glooSpeedTip}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyProHud}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        {copiedProHud ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>HUD Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-amber-400" />
                            <span>Copy Pro HUD</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyFingerSetup(activeProPreset.fingerSetup)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Apply {activeProPreset.fingerSetup.toUpperCase()}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 border border-slate-800 rounded-lg bg-[#121722] divide-y sm:divide-y-0 sm:divide-x divide-slate-800 text-center">
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Fire</div>
                      <div className="text-sm font-bold text-amber-400 font-mono-tabular">
                        {activeProPreset.buttonSizes.fire}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Gloo Wall</div>
                      <div className="text-sm font-bold text-white font-mono-tabular">
                        {activeProPreset.buttonSizes.gloo}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Jump</div>
                      <div className="text-sm font-bold text-white font-mono-tabular">
                        {activeProPreset.buttonSizes.jump}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Crouch</div>
                      <div className="text-sm font-bold text-white font-mono-tabular">
                        {activeProPreset.buttonSizes.crouch}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Scope</div>
                      <div className="text-sm font-bold text-white font-mono-tabular">
                        {activeProPreset.buttonSizes.scope}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-[11px] text-slate-400">Quick Switch</div>
                      <div className="text-sm font-bold text-emerald-400 font-mono-tabular">
                        {activeProPreset.buttonSizes.quickSwitch}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 3: FPS, Lag Reduction, Graphics & Battery Saving Guide */}
      {activeTab === 'fps' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {PERFORMANCE_GUIDES.map((guide) => (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setManualTierId(guide.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    activePerfGuide.id === guide.id
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {guide.ramRange}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-400 font-mono-tabular">
              Active Phone: {selectedPhone.brand} {selectedPhone.model} ({selectedRam} GB)
            </div>
          </div>

          {/* Graphics Matrix Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="p-4">
              <div className="text-xs text-slate-400">Graphics Setting</div>
              <div className="text-base font-bold text-white mt-1">
                {activePerfGuide.graphics}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-400">FPS Setting</div>
              <div className="text-base font-bold text-amber-400 font-mono-tabular mt-1">
                {activePerfGuide.fps}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-400">Shadow</div>
              <div className="text-base font-bold text-white mt-1">
                {activePerfGuide.shadow}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-400">High Resolution</div>
              <div className="text-base font-bold text-white mt-1">
                {activePerfGuide.highRes}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Lag Reduction Guide */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Gauge className="w-4 h-4 text-amber-400" />
                <span>Lag Reduction Tips</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activePerfGuide.lagTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold">·</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Battery Saving & Thermal Guide */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
                <span>Battery Saving & Cooling</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activePerfGuide.batteryTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">·</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Pre-Match Lag Fix Checklist */}
            <div className="lg:col-span-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Pre-Match Lag Checklist</span>
                </h3>
                <span className="text-xs font-mono-tabular text-amber-400">
                  {checkedLagIds.length}/{LAG_FIX_CHECKLIST.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {LAG_FIX_CHECKLIST.map((item) => {
                  const checked = checkedLagIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleLagCheck(item.id)}
                      className="w-full py-2 px-2.5 rounded-lg bg-[#121722] border border-slate-800/80 hover:border-slate-700 flex items-center gap-2.5 text-left transition-colors"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`text-xs ${
                          checked ? 'text-slate-400 line-through' : 'text-slate-200'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Game Mode, Graphics & Pre-Match Device Planner */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0B0E14] border border-amber-500/30 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Game Mode &amp; In-Game Graphics Planner
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manual pre-match phone setup checklist aur Free Fire graphics settings planner (no fake OS claims or background modification).
                </p>
              </div>
              <button
                type="button"
                onClick={copyGameModeSummary}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                {copiedGameMode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Preset Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Game Mode Setup</span>
                  </>
                )}
              </button>
            </div>

            {/* Performance Profile Selector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-300">Performance Profile</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'performance', label: 'Performance' },
                        { id: 'balanced', label: 'Balanced' },
                        { id: 'battery', label: 'Battery Saver' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateGameModeConfig({ mode: m.id })}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                          gameModeConfig.mode === m.id
                            ? 'bg-amber-500 text-slate-950 border-amber-500'
                            : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Graphics / FPS / Shadow / Anti-Aliasing / Storage */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5">
                    <span className="text-slate-400">Graphics</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Smooth', 'Standard', 'Ultra', 'High'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => updateGameModeConfig({ graphics: g })}
                          className={`py-1.5 px-2 rounded-lg border font-medium ${
                            gameModeConfig.graphics === g
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-[#121722] border-slate-800 text-slate-300'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-slate-400">FPS Setting</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Normal', 'High'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => updateGameModeConfig({ fps: f })}
                          className={`py-1.5 px-2 rounded-lg border font-medium ${
                            gameModeConfig.fps === f
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-[#121722] border-slate-800 text-slate-300'
                          }`}
                        >
                          {f} FPS
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-slate-400">Shadow</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Off', 'On'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => updateGameModeConfig({ shadow: s })}
                          className={`py-1.5 px-2 rounded-lg border font-medium ${
                            gameModeConfig.shadow === s
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-[#121722] border-slate-800 text-slate-300'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-slate-400">Anti-Aliasing</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['Off', 'On'] as const).map((aa) => (
                        <button
                          key={aa}
                          type="button"
                          onClick={() => updateGameModeConfig({ antiAliasing: aa })}
                          className={`py-1.5 px-2 rounded-lg border font-medium ${
                            gameModeConfig.antiAliasing === aa
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-[#121722] border-slate-800 text-slate-300'
                          }`}
                        >
                          {aa}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="text-slate-400">Background Apps &amp; Storage Option</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Clean Cache', 'Keep 20%+ Free', 'Light Assets Only'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateGameModeConfig({ storageMode: st })}
                        className={`py-1.5 px-2 rounded-lg border font-medium truncate ${
                          gameModeConfig.storageMode === st
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-[#121722] border-slate-800 text-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pre-Match Device Checklist */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GAME_MODE_CHECKLIST_ITEMS.map((item) => {
                  const enabled = Boolean(gameModeConfig.checks[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleGameModeCheck(item.id)}
                      className={`p-3 rounded-xl border text-left transition-colors flex items-start gap-2.5 ${
                        enabled
                          ? 'bg-emerald-500/10 border-emerald-500/40'
                          : 'bg-[#121722] border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {enabled ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white">{item.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          {item.hint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
