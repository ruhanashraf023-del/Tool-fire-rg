import React, { useEffect, useRef, useState } from 'react';
import {
  Film,
  Pause,
  Play,
  RotateCcw,
  Shield,
  SkipForward,
  Upload,
  Youtube,
  Zap,
} from 'lucide-react';

interface HeadshotTechniqueFilmRoomProps {
  onOpenNewVideoPopup?: () => void;
}

interface ClipKeyframe {
  id: number;
  timestamp: string;
  title: string;
  phase: 'BAIT' | 'PEEK' | 'DRAG ONE-TAP' | 'ANGLE HOLD' | 'CLUTCH WALL';
  hinglishTip: string;
  playerPos: { x: number; y: number };
  enemyPos: { x: number; y: number };
  crosshairPos: { x: number; y: number };
  glooWalls: Array<{ x: number; y: number; color: 'blue' | 'lava' }>;
  dragArc?: string;
  damagePopup?: string;
  firstBlood?: boolean;
}

const CLIP_KEYFRAMES: ClipKeyframe[] = [
  {
    id: 0,
    timestamp: '00:02',
    title: 'Sit-Up Gloo Wall Bait (Blue Winged Wall)',
    phase: 'BAIT',
    hinglishTip:
      'Pehla fake movement dikha kar turant crouch/sit-up Gloo Wall lagao aur left-right strafe karo taaki enemy ki shot miss ho.',
    playerPos: { x: 28, y: 68 },
    enemyPos: { x: 64, y: 26 },
    crosshairPos: { x: 52, y: 40 },
    glooWalls: [
      { x: 38, y: 54, color: 'blue' },
      { x: 48, y: 50, color: 'lava' },
    ],
  },
  {
    id: 1,
    timestamp: '00:08',
    title: 'Wide Right-Side Peek + Quick Weapon Switch',
    phase: 'PEEK',
    hinglishTip:
      'Wall ke right corner se sprint + quick switch karte hue wide niklo. Fire dabane se pehle crosshair enemy ke chest level par set rakho.',
    playerPos: { x: 34, y: 66 },
    enemyPos: { x: 74, y: 40 },
    crosshairPos: { x: 72, y: 42 },
    glooWalls: [{ x: 22, y: 56, color: 'blue' }],
  },
  {
    id: 2,
    timestamp: '00:11',
    title: 'Rotation / C-Drag One-Tap (FIRST BLOOD)',
    phase: 'DRAG ONE-TAP',
    hinglishTip:
      'Fire button ko neeche se halka right-curve dekar upar head zone tak 110ms mein drag karo — pure red number lagte hi movement chalu rakho.',
    playerPos: { x: 40, y: 64 },
    enemyPos: { x: 70, y: 38 },
    crosshairPos: { x: 70, y: 31 },
    glooWalls: [{ x: 64, y: 48, color: 'blue' }],
    dragArc: 'M 42 74 Q 56 66 70 31',
    damagePopup: '185 HEADSHOT',
    firstBlood: true,
  },
  {
    id: 3,
    timestamp: '00:15',
    title: '5-1 Clutch Round: Cover Edge Bait',
    phase: 'ANGLE HOLD',
    hinglishTip:
      'Blue Gloo Wall ke edge par chipak kar right-side angle hold karo. Enemy ko khule ground mein step-out karne do, khud open mein mat jao.',
    playerPos: { x: 30, y: 58 },
    enemyPos: { x: 42, y: 28 },
    crosshairPos: { x: 42, y: 31 },
    glooWalls: [{ x: 26, y: 48, color: 'blue' }],
  },
  {
    id: 4,
    timestamp: '00:17',
    title: 'Jump-Drag Headshot + Instant Defensive Gloo Wall',
    phase: 'CLUTCH WALL',
    hinglishTip:
      '6-1 finish: Wide-angle headshot (120 + 53 red damage) maarte hi microseconds mein turant front Blue Gloo Wall drop karo taaki trade damage zero rahe.',
    playerPos: { x: 36, y: 66 },
    enemyPos: { x: 68, y: 28 },
    crosshairPos: { x: 68, y: 22 },
    glooWalls: [
      { x: 58, y: 46, color: 'blue' },
      { x: 44, y: 54, color: 'blue' },
    ],
    dragArc: 'M 38 72 Q 55 58 68 22',
    damagePopup: '120 · 53 RED',
    firstBlood: true,
  },
];

export const HeadshotTechniqueFilmRoom: React.FC<HeadshotTechniqueFilmRoomProps> = ({
  onOpenNewVideoPopup,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const localUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isPlaying || localVideoUrl) return;
    const intervalMs = slowMo ? 2600 : 1600;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % CLIP_KEYFRAMES.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, slowMo, localVideoUrl]);

  useEffect(() => {
    return () => {
      if (localUrlRef.current) {
        URL.revokeObjectURL(localUrlRef.current);
      }
    };
  }, []);

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localUrlRef.current) {
      URL.revokeObjectURL(localUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    localUrlRef.current = nextUrl;
    setLocalVideoUrl(nextUrl);
  };

  const activeFrame = CLIP_KEYFRAMES[stepIdx];

  return (
    <div className="p-5 rounded-2xl bg-[#0B0E14] border border-amber-500/35 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
            <Film className="w-4 h-4" />
            <span>1v1 Custom Headshot Video Technique Guide (00:00 – 00:19)</span>
          </div>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Video Dekhkar Pro One-Tap &amp; Sit-Up Gloo Wall Technique Seekhein
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Aapke gameplay clip ke har move (Wide Peek, C-Rotation Drag &amp; Instant Blue Gloo Wall) ka step-by-step interactive video breakdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenNewVideoPopup && (
            <button
              type="button"
              onClick={onOpenNewVideoPopup}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Youtube className="w-4 h-4" />
              <span>Watch New Video</span>
            </button>
          )}
          <label className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>{localVideoUrl ? 'Change Clip' : 'Load Apni Clip (.mp4)'}</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleLocalFileChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Main Split: Replay Stage / Video Player + 5-Step Technique Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Video / Animated Replay Player */}
        <div className="lg:col-span-6 space-y-3">
          {localVideoUrl ? (
            <div className="space-y-2">
              <div className="relative aspect-[9/16] max-h-[420px] mx-auto rounded-xl overflow-hidden bg-black border border-slate-700">
                <video
                  src={localVideoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setLocalVideoUrl(null)}
                  className="text-xs text-amber-400 hover:underline"
                >
                  Interactive Step Breakdown Replay par wapas aayein
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative aspect-video w-full rounded-xl bg-gradient-to-b from-[#161E2E] to-[#0B0F17] border border-slate-700 overflow-hidden select-none">
                {/* Scoreboard HUD mimicking CS 1v1 clip */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-3 px-3 py-1 rounded-lg bg-black/75 border border-slate-700 text-[11px] font-mono-tabular z-10">
                  <span className="text-sky-400 font-bold">YOU {stepIdx >= 3 ? 6 : 3}</span>
                  <span className="text-slate-400">· {activeFrame.timestamp} ·</span>
                  <span className="text-rose-400 font-bold">1 OPP</span>
                </div>

                {/* First Blood Callout */}
                {activeFrame.firstBlood && (
                  <div className="absolute top-11 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-md bg-rose-600/90 text-white text-[10px] font-black tracking-wider shadow-lg z-10 animate-pulse">
                    FIRST BLOOD · {activeFrame.damagePopup}
                  </div>
                )}

                {/* Arena Floor Grid */}
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #475569 1px, transparent 1px), linear-gradient(to bottom, #475569 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />

                {/* Drag Trajectory SVG */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {activeFrame.dragArc && (
                    <path
                      d={activeFrame.dragArc}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="1.6"
                      strokeDasharray="2.5 2"
                    />
                  )}
                </svg>

                {/* Gloo Walls */}
                {activeFrame.glooWalls.map((wall, idx) => (
                  <div
                    key={`${wall.x}-${wall.y}-${idx}`}
                    style={{ left: `${wall.x}%`, top: `${wall.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-14 h-5 rounded-md border-2 flex items-center justify-center text-[9px] font-bold shadow-md transition-all duration-500 ${
                      wall.color === 'blue'
                        ? 'bg-sky-500/35 border-sky-400 text-sky-100'
                        : 'bg-orange-600/35 border-orange-400 text-orange-100'
                    }`}
                  >
                    GLOO
                  </div>
                ))}

                {/* Enemy Marker */}
                <div
                  style={{ left: `${activeFrame.enemyPos.x}%`, top: `${activeFrame.enemyPos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-500"
                >
                  <div className="w-7 h-7 rounded-full bg-rose-500/30 border-2 border-rose-400 flex items-center justify-center text-[9px] font-bold text-rose-100">
                    ENEMY
                  </div>
                </div>

                {/* Crosshair Marker */}
                <div
                  style={{
                    left: `${activeFrame.crosshairPos.x}%`,
                    top: `${activeFrame.crosshairPos.y}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-amber-400 flex items-center justify-center transition-all duration-500"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                </div>

                {/* Player Marker */}
                <div
                  style={{ left: `${activeFrame.playerPos.x}%`, top: `${activeFrame.playerPos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-500"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/25 border-2 border-emerald-400 flex items-center justify-center text-[9px] font-bold text-emerald-100">
                    YOU
                  </div>
                </div>

                {/* Bottom Phase Tag */}
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] bg-black/75 border border-slate-800 rounded-lg px-3 py-1.5">
                  <span className="text-amber-400 font-bold">{activeFrame.phase}</span>
                  <span className="text-slate-300 truncate ml-2">{activeFrame.title}</span>
                </div>
              </div>

              {/* Video Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play Replay'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => (prev + 1) % CLIP_KEYFRAMES.length);
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#121722] border border-slate-700 text-slate-200 hover:text-white text-xs font-medium flex items-center gap-1"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Next Move</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStepIdx(0);
                      setIsPlaying(true);
                    }}
                    aria-label="Restart technique replay"
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#121722] border border-slate-700 text-slate-300 hover:text-white text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSlowMo((s) => !s)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-mono-tabular font-semibold transition-colors ${
                    slowMo
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-[#121722] border-slate-700 text-slate-300'
                  }`}
                >
                  {slowMo ? '0.5x Slow-Mo ON' : '1.0x Normal Speed'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right: 5-Step Technique Breakdown */}
        <div className="lg:col-span-6 space-y-2.5">
          {CLIP_KEYFRAMES.map((frame, index) => {
            const active = index === stepIdx;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => {
                  setStepIdx(index);
                  setIsPlaying(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-amber-500/10 border-amber-500'
                    : 'bg-[#121722] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-[#0B0E14] border border-slate-700 text-[11px] font-mono-tabular text-amber-400 shrink-0">
                      {frame.timestamp}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-white truncate">
                      {frame.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono-tabular text-emerald-400 shrink-0">
                    {frame.phase}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {frame.hinglishTip}
                </p>
              </button>
            );
          })}

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-200">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Pro Combo Rule from Video:
              </span>{' '}
              Shot lagne ke turant baad hamesha Crouch + Gloo Wall lagao — open mein rukoge toh enemy counter one-tap maarega.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
