import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Play, RotateCcw, Target, Timer, Zap } from 'lucide-react';
import { HeadshotTechniqueFilmRoom } from './HeadshotTechniqueFilmRoom';

interface AimTesterPadProps {
  generalSensitivity: number;
  deviceLabel: string;
  onOpenNewVideoPopup?: () => void;
}

type AimMode = 'headshot' | 'reaction' | 'challenge';

interface TargetPos {
  x: number;
  y: number;
  size: number;
}

const STORAGE_BEST_CHALLENGE_KEY = 'te_prime_aim_challenge_best_v1';

export const AimTesterPad: React.FC<AimTesterPadProps> = ({
  generalSensitivity,
  deviceLabel,
  onOpenNewVideoPopup,
}) => {
  const [mode, setMode] = useState<AimMode>('headshot');

  // Headshot Practice State
  const [headHits, setHeadHits] = useState(0);
  const [bodyHits, setBodyHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [lastFlickMs, setLastFlickMs] = useState<number | null>(null);
  const [lastHitLabel, setLastHitLabel] = useState<string>('Head zone (red circle) par tap karein');
  const [target, setTarget] = useState<TargetPos>({ x: 50, y: 50, size: 100 });
  const [crosshair, setCrosshair] = useState({ x: 50, y: 50 });

  // Reaction Time Test State
  const [reactionPhase, setReactionPhase] = useState<'idle' | 'waiting' | 'ready' | 'early' | 'done'>('idle');
  const [reactionHistory, setReactionHistory] = useState<number[]>([]);
  const [lastReactionTestMs, setLastReactionTestMs] = useState<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const reactionStartRef = useRef<number>(0);

  // Aim Accuracy Challenge (20s Timed) State
  const [challengeActive, setChallengeActive] = useState(false);
  const [challengeTimeLeft, setChallengeTimeLeft] = useState(20);
  const [challengeHits, setChallengeHits] = useState(0);
  const [challengeClicks, setChallengeClicks] = useState(0);
  const [challengeBest, setChallengeBest] = useState<{ hits: number; accuracy: number }>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BEST_CHALLENGE_KEY);
      return raw ? (JSON.parse(raw) as { hits: number; accuracy: number }) : { hits: 0, accuracy: 0 };
    } catch {
      return { hits: 0, accuracy: 0 };
    }
  });

  const spawnTimeRef = useRef<number>(Date.now());
  const padRef = useRef<HTMLDivElement>(null);

  const spawnTarget = useCallback((sizeScale = 100) => {
    const nextX = 16 + Math.random() * 68;
    const nextY = 22 + Math.random() * 58;
    setTarget({
      x: nextX,
      y: nextY,
      size: sizeScale,
    });
    spawnTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    spawnTarget(100);
  }, [spawnTarget]);

  // Cleanup reaction timeout on unmount
  useEffect(() => {
    return () => {
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
    };
  }, []);

  // Challenge countdown timer
  useEffect(() => {
    if (!challengeActive) return;
    if (challengeTimeLeft <= 0) {
      setChallengeActive(false);
      const acc = challengeClicks > 0 ? Math.round((challengeHits / challengeClicks) * 100) : 0;
      if (
        challengeHits > challengeBest.hits ||
        (challengeHits === challengeBest.hits && acc > challengeBest.accuracy)
      ) {
        const nextBest = { hits: challengeHits, accuracy: acc };
        setChallengeBest(nextBest);
        try {
          localStorage.setItem(STORAGE_BEST_CHALLENGE_KEY, JSON.stringify(nextBest));
        } catch {
          // Ignore storage quota errors
        }
      }
      return;
    }

    const id = window.setTimeout(() => {
      setChallengeTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [challengeActive, challengeTimeLeft, challengeHits, challengeClicks, challengeBest]);

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;

    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;

    const gain = 0.85 + (generalSensitivity / 300) * 0.35;
    const scaledX = Math.max(4, Math.min(96, 50 + (rawX - 50) * gain));
    const scaledY = Math.max(6, Math.min(94, 50 + (rawY - 50) * gain));
    setCrosshair({ x: scaledX, y: scaledY });
  };

  const handleHeadshotPadClick = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const gain = 0.85 + (generalSensitivity / 300) * 0.35;
    const clickX = Math.max(4, Math.min(96, 50 + (rawX - 50) * gain));
    const clickY = Math.max(6, Math.min(94, 50 + (rawY - 50) * gain));
    setCrosshair({ x: clickX, y: clickY });

    setAttempts((prev) => prev + 1);

    // Head circle sits slightly above center (target.y - 4.5%)
    const headDx = clickX - target.x;
    const headDy = clickY - (target.y - 4.5);
    const headDist = Math.sqrt(headDx * headDx + headDy * headDy);

    // Body torso sits slightly below center (target.y + 4.5%)
    const bodyDx = clickX - target.x;
    const bodyDy = clickY - (target.y + 4.5);
    const bodyDist = Math.sqrt(bodyDx * bodyDx + bodyDy * bodyDy);

    if (headDist <= 6.8) {
      const flick = Date.now() - spawnTimeRef.current;
      setHeadHits((prev) => prev + 1);
      setLastFlickMs(flick);
      setLastHitLabel(`Pure Red Headshot! (${flick}ms flick)`);
      spawnTarget(100);
    } else if (bodyDist <= 8.5) {
      setBodyHits((prev) => prev + 1);
      setLastHitLabel('Body Hit — Crosshair thoda upar head par rakhein');
      spawnTarget(100);
    } else {
      setLastHitLabel('Miss — Target par focus karke flick karein');
    }
  };

  const handleStartReaction = () => {
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    setReactionPhase('waiting');
    const delayMs = 1300 + Math.random() * 2400;
    reactionTimerRef.current = window.setTimeout(() => {
      reactionStartRef.current = performance.now();
      setReactionPhase('ready');
    }, delayMs);
  };

  const handleReactionPadTap = () => {
    if (reactionPhase === 'idle' || reactionPhase === 'done' || reactionPhase === 'early') {
      handleStartReaction();
      return;
    }
    if (reactionPhase === 'waiting') {
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
      setReactionPhase('early');
      return;
    }
    if (reactionPhase === 'ready') {
      const elapsed = Math.round(performance.now() - reactionStartRef.current);
      setLastReactionTestMs(elapsed);
      setReactionHistory((prev) => [elapsed, ...prev].slice(0, 5));
      setReactionPhase('done');
    }
  };

  const startAccuracyChallenge = () => {
    setChallengeHits(0);
    setChallengeClicks(0);
    setChallengeTimeLeft(20);
    setChallengeActive(true);
    spawnTarget(100);
  };

  const handleChallengePadClick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!challengeActive) return;
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const gain = 0.85 + (generalSensitivity / 300) * 0.35;
    const clickX = Math.max(4, Math.min(96, 50 + (rawX - 50) * gain));
    const clickY = Math.max(6, Math.min(94, 50 + (rawY - 50) * gain));
    setCrosshair({ x: clickX, y: clickY });

    setChallengeClicks((prev) => prev + 1);
    const dx = clickX - target.x;
    const dy = clickY - target.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const hitRadius = Math.max(5.5, (target.size / 100) * 9.5);
    if (dist <= hitRadius) {
      const nextHits = challengeHits + 1;
      setChallengeHits(nextHits);
      // Gradually shrink target down to 68% as hits increase
      const nextScale = Math.max(68, 100 - nextHits * 2);
      spawnTarget(nextScale);
    }
  };

  const resetAllStats = () => {
    setHeadHits(0);
    setBodyHits(0);
    setAttempts(0);
    setLastFlickMs(null);
    setLastHitLabel('Head zone (red circle) par tap karein');
    setReactionHistory([]);
    setLastReactionTestMs(null);
    setReactionPhase('idle');
    setChallengeActive(false);
    setChallengeTimeLeft(20);
    setChallengeHits(0);
    setChallengeClicks(0);
    spawnTarget(100);
  };

  const totalHits = headHits + bodyHits;
  const hsRate = totalHits > 0 ? Math.round((headHits / totalHits) * 100) : 0;
  const avgReaction =
    reactionHistory.length > 0
      ? Math.round(reactionHistory.reduce((s, v) => s + v, 0) / reactionHistory.length)
      : null;
  const bestReaction =
    reactionHistory.length > 0 ? Math.min(...reactionHistory) : null;
  const challengeAccuracy =
    challengeClicks > 0 ? Math.round((challengeHits / challengeClicks) * 100) : 0;

  return (
    <section
      id="aim-tester"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Aim Training Arena &amp; Reaction Test
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Sensitivity ({generalSensitivity}) par Headshot Practice, Millisecond Reaction Test aur 20s Aim Accuracy Challenge khelein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0E14] border border-slate-800">
            {(
              [
                { id: 'headshot', label: 'Headshot Practice' },
                { id: 'reaction', label: 'Reaction Time' },
                { id: 'challenge', label: 'Accuracy Challenge' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetAllStats}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* MODE 1: HEADSHOT PRACTICE */}
      {mode === 'headshot' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tabular">
            <span className="text-amber-300 font-medium">{lastHitLabel}</span>
            <div className="flex items-center gap-4 text-slate-300">
              <span>Headshots: {headHits}</span>
              <span>Body: {bodyHits}</span>
              <span>HS Rate: {hsRate}%</span>
              <span>Attempts: {attempts}</span>
              {lastFlickMs !== null && <span>Flick: {lastFlickMs}ms</span>}
            </div>
          </div>

          <div
            ref={padRef}
            onPointerMove={handlePadPointerMove}
            onPointerDown={handleHeadshotPadClick}
            className="relative h-72 sm:h-80 w-full rounded-xl bg-[#0B0E14] border border-slate-800 overflow-hidden cursor-crosshair select-none touch-none"
          >
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            <div className="absolute top-3 left-4 text-xs text-slate-500 pointer-events-none">
              {deviceLabel} · Red Head Circle = Headshot | Grey Torso = Body
            </div>

            {/* Enemy Head + Torso Silhouette */}
            <div
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
            >
              <div className="w-9 h-9 rounded-full border-2 border-rose-500 bg-rose-500/25 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              </div>
              <div className="w-11 h-11 rounded-md border border-slate-600 bg-slate-800/70 mt-1 flex items-center justify-center text-[10px] text-slate-400">
                BODY
              </div>
            </div>

            {/* Dynamic Crosshair */}
            <div
              style={{ left: `${crosshair.x}%`, top: `${crosshair.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none text-amber-400"
            >
              <Crosshair className="w-6 h-6" />
            </div>
          </div>

          <HeadshotTechniqueFilmRoom onOpenNewVideoPopup={onOpenNewVideoPopup} />
        </div>
      )}

      {/* MODE 2: REACTION TIME TEST */}
      {mode === 'reaction' && (
        <div className="space-y-4">
          <button
            type="button"
            onPointerDown={handleReactionPadTap}
            className={`w-full h-64 sm:h-72 rounded-xl border-2 flex flex-col items-center justify-center gap-2 p-6 text-center transition-colors select-none ${
              reactionPhase === 'waiting'
                ? 'bg-rose-500/20 border-rose-500 text-rose-100'
                : reactionPhase === 'ready'
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                : reactionPhase === 'early'
                ? 'bg-amber-500/20 border-amber-500 text-amber-100'
                : 'bg-[#0B0E14] border-slate-700 hover:border-amber-500 text-white'
            }`}
          >
            <Zap className="w-8 h-8 text-amber-400" />
            {reactionPhase === 'idle' && (
              <>
                <div className="text-xl font-bold">Reaction Time Test Shuru Karein</div>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                  Click karte hi screen Red hogi. Jaise hi screen Green ho, turant tap karein!
                </p>
              </>
            )}
            {reactionPhase === 'waiting' && (
              <>
                <div className="text-xl font-bold">Green Hone Ka Wait Karein...</div>
                <p className="text-xs text-rose-200">Abhi mat dabana — green flash aane dein</p>
              </>
            )}
            {reactionPhase === 'ready' && (
              <>
                <div className="text-3xl font-black tracking-wide">TAP NOW!</div>
                <p className="text-xs text-emerald-200">Jaldi click / tap karein!</p>
              </>
            )}
            {reactionPhase === 'early' && (
              <>
                <div className="text-xl font-bold">Bahut Jaldi Tap Ho Gaya!</div>
                <p className="text-xs text-amber-200">Dobara try karne ke liye click karein</p>
              </>
            )}
            {reactionPhase === 'done' && (
              <>
                <div className="text-4xl font-black font-mono-tabular text-amber-400">
                  {lastReactionTestMs} ms
                </div>
                <p className="text-xs sm:text-sm text-slate-300">
                  {lastReactionTestMs !== null && lastReactionTestMs <= 210
                    ? 'Pro Esports Reflex Level! Next round ke liye click karein.'
                    : 'Achha reflex! Dobara test karne ke liye click karein.'}
                </p>
              </>
            )}
          </button>

          <div className="grid grid-cols-3 border border-slate-800 rounded-xl bg-[#0B0E14] divide-x divide-slate-800 text-center font-mono-tabular">
            <div className="p-3">
              <div className="text-[11px] text-slate-400">Last Reflex</div>
              <div className="text-base font-bold text-white mt-0.5">
                {lastReactionTestMs !== null ? `${lastReactionTestMs} ms` : '—'}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] text-slate-400">Best (5 Trials)</div>
              <div className="text-base font-bold text-emerald-400 mt-0.5">
                {bestReaction !== null ? `${bestReaction} ms` : '—'}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] text-slate-400">Average</div>
              <div className="text-base font-bold text-amber-400 mt-0.5">
                {avgReaction !== null ? `${avgReaction} ms` : '—'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: 20-SECOND AIM ACCURACY CHALLENGE */}
      {mode === 'challenge' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular text-slate-300">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Timer className="w-4 h-4" />
                <span>Time: {challengeTimeLeft}s</span>
              </span>
              <span>Hits: {challengeHits}</span>
              <span>Accuracy: {challengeAccuracy}%</span>
              <span className="text-emerald-400">
                Best: {challengeBest.hits} Hits ({challengeBest.accuracy}%)
              </span>
            </div>

            <button
              type="button"
              onClick={startAccuracyChallenge}
              className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{challengeActive ? 'Restart 20s' : 'Start 20s Challenge'}</span>
            </button>
          </div>

          <div
            ref={padRef}
            onPointerMove={handlePadPointerMove}
            onPointerDown={handleChallengePadClick}
            className="relative h-72 sm:h-80 w-full rounded-xl bg-[#0B0E14] border border-slate-800 overflow-hidden cursor-crosshair select-none touch-none"
          >
            {!challengeActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B0E14]/90 z-10 p-4 text-center">
                <Target className="w-8 h-8 text-amber-400" />
                <div className="text-lg font-bold text-white">
                  {challengeClicks > 0
                    ? `Challenge Complete: ${challengeHits} Hits (${challengeAccuracy}% Accuracy)`
                    : '20-Second Shrinking Target Accuracy Challenge'}
                </div>
                <p className="text-xs text-slate-400 max-w-md">
                  Har hit par target chhota hota jayega. Miss kiye bina zyada se zyada targets hit karein!
                </p>
                <button
                  type="button"
                  onClick={startAccuracyChallenge}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
                >
                  {challengeClicks > 0 ? 'Play Again' : 'Start Challenge'}
                </button>
              </div>
            ) : (
              <>
                <div
                  style={{
                    left: `${target.x}%`,
                    top: `${target.y}%`,
                    width: `${Math.max(26, (target.size / 100) * 46)}px`,
                    height: `${Math.max(26, (target.size / 100) * 46)}px`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400 bg-amber-500/25 flex items-center justify-center pointer-events-none"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                </div>

                <div
                  style={{ left: `${crosshair.x}%`, top: `${crosshair.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none text-white"
                >
                  <Crosshair className="w-5 h-5" />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
