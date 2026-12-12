import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Crosshair,
  Dices,
  Gamepad2,
  Laugh,
  Palette,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Timer,
  Vote,
  Zap,
} from 'lucide-react';

interface ProToolsAndFunZoneSectionProps {
  onCopyText: (text: string, label?: string) => void;
}

type SubView = 'pro-tools' | 'fun-zone';

const WHEEL_CHALLENGES = [
  'Desert Eagle Only 1v1',
  'Zero Gloo Wall Round',
  'Double AWM Quick Switch',
  'Hot Drop Clock Tower',
  'M1887 No-Jump One-Tap',
  'Pistol Only BR Survival',
  'Tatsuya + MP40 Full Rush',
  'Crouch-Only Final Zone',
];

const QUIZ_QUESTIONS = [
  {
    q: 'Kis gun ka Armor Penetration SMG category me sabse zyada (63%) hai?',
    options: ['MP40', 'UMP', 'MAC10', 'Thompson'],
    answer: 'UMP',
  },
  {
    q: 'Gloo Wall ke aar-paar damage aur enemy mark karne wali active skill kiski hai?',
    options: ['Skyler', 'Iris', 'Homer', 'Chrono'],
    answer: 'Iris',
  },
  {
    q: 'FFWS Grand Finals ke Champion Rush rule me kitne points ke baad next Booyah jeetne par Champion bante hain?',
    options: ['50 Points', '65 Points', '80 Points', '100 Points'],
    answer: '80 Points',
  },
  {
    q: 'M1887 ya Desert Eagle me 1-tap drag ke liye kaunsa Fire Button size best mana jata hai?',
    options: ['15%–20%', '42%–48%', '75%–85%', '95%–100%'],
    answer: '42%–48%',
  },
  {
    q: 'Orion ki Crimson Crush shield activate karne ke liye kitna EP chahiye?',
    options: ['50 EP', '100 EP', '200 EP', '250 EP'],
    answer: '200 EP',
  },
];

const MEMORY_CARDS_BASE = [
  'AWM',
  'M1887',
  'Tatsuya',
  'Gloo Wall',
  'Booyah',
  'Alok',
];

const FUN_QUOTES_FACTS = [
  'Pro Fact: M82B gloo wall ke peeche chhupe enemy par 80% armor penetration ke saath direct damage karti hai!',
  'Gaming Mindset: 2 loss streak ke baad 10 minute paani peene aur stretch karne se reflex 25% sharp hota hai.',
  'Funny Excuse: "Bhai mera ping 999+ ho gaya tha warna woh 1-tap pakka tha!"',
  'Squad Roast: "Loot karne me sabse tez, aur zone aane par medkit maangne me bhi sabse aage!"',
  'Pro Fact: Falco pet squad ke sabhi 4 players ko skydive speed boost deta hai — sirf ek player ko rakhna kaafi hai.',
];

const VOCABULARY_GLOSSARY = [
  { term: 'IGL', def: 'In-Game Leader — jo squad ke zone rotation aur fight calls leta hai.' },
  { term: 'Third-Party', def: 'Jab do squads aapas me lad rahi hon aur aap peeche se dono ko finish karein.' },
  { term: 'J-Drag / U-Drag', def: 'Fire button ko neeche se halka curve karke upar drag karne ki one-tap technique.' },
  { term: 'Sit-Up Gloo', def: 'Fire ke turant baad crouch dabakar close cover me gloo wall lagana.' },
  { term: 'Flank', def: 'Enemy ke side ya peeche ke angle se chupke attack karna jab woh front me busy ho.' },
  { term: 'Clutch', def: 'Jab aapka squad knock ho aur aap akela 1v3 ya 1v4 round jeet jayein.' },
];

const STORAGE_POLL_KEY = 'te_prime_fun_polls_v1';
const STORAGE_CPS_BEST_KEY = 'te_prime_cps_best_v1';

export const ProToolsAndFunZoneSection: React.FC<ProToolsAndFunZoneSectionProps> = ({
  onCopyText,
}) => {
  const [subView, setSubView] = useState<SubView>('pro-tools');

  // Practice Crosshair Visualizer (Practice visual guide only)
  const [xhairColor, setXhairColor] = useState<string>('#F59E0B');
  const [xhairSize, setXhairSize] = useState<number>(18);
  const [xhairThickness, setXhairThickness] = useState<number>(3);
  const [xhairGap, setXhairGap] = useState<number>(6);
  const [xhairCenterDot, setXhairCenterDot] = useState<boolean>(true);

  // Tap Speed / CPS Tester (10s)
  const [cpsActive, setCpsActive] = useState(false);
  const [cpsFinished, setCpsFinished] = useState(false);
  const [cpsTaps, setCpsTaps] = useState(0);
  const [cpsTimeLeft, setCpsTimeLeft] = useState(10);
  const [bestCps, setBestCps] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(STORAGE_CPS_BEST_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const cpsTimerRef = useRef<number | null>(null);

  // Stopwatch / Session Timer
  const [swSeconds, setSwSeconds] = useState(0);
  const [swRunning, setSwRunning] = useState(false);

  // Random Loadout Picker
  const [randomPick, setRandomPick] = useState({
    weapon: 'M1887 + UMP',
    character: 'Tatsuya + Kelly + Hayato + Luna',
    drop: 'Observatory (Bermuda)',
    challenge: 'Zero Grenade Rush',
  });

  // Creator Suite
  const [creatorTopic, setCreatorTopic] = useState('One-Tap Desert Eagle');
  const [creatorTone, setCreatorTone] = useState<'Hype' | 'Pro Tutorial'>('Hype');

  // Fun Zone: Challenge Wheel
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelResult, setWheelResult] = useState<string>(WHEEL_CHALLENGES[0]);
  const [wheelSpinning, setWheelSpinning] = useState(false);

  // Fun Zone: Quiz Arena
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  // Fun Zone: Memory Match Game
  const [memoryDeck, setMemoryDeck] = useState<Array<{ id: number; label: string; flipped: boolean; matched: boolean }>>(() => {
    const doubled = [...MEMORY_CARDS_BASE, ...MEMORY_CARDS_BASE]
      .sort(() => Math.random() - 0.5)
      .map((label, idx) => ({ id: idx, label, flipped: false, matched: false }));
    return doubled;
  });
  const [memorySelected, setMemorySelected] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);

  // Fun Zone: Daily Fact / Quote / Roast + Polls
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [polls, setPolls] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_POLL_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch {
      // ignore
    }
    return { Tatsuya: 42, 'DJ Alok': 35, Orion: 28, Homer: 19 };
  });

  // CPS countdown effect
  useEffect(() => {
    if (!cpsActive) return;
    cpsTimerRef.current = window.setInterval(() => {
      setCpsTimeLeft((prev) => {
        if (prev <= 1) {
          if (cpsTimerRef.current) clearInterval(cpsTimerRef.current);
          setCpsActive(false);
          setCpsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (cpsTimerRef.current) clearInterval(cpsTimerRef.current);
    };
  }, [cpsActive]);

  useEffect(() => {
    if (!cpsFinished) return;
    const score = Number((cpsTaps / 10).toFixed(1));
    if (score > bestCps) {
      setBestCps(score);
      try {
        localStorage.setItem(STORAGE_CPS_BEST_KEY, String(score));
      } catch {
        // ignore
      }
    }
  }, [cpsFinished, cpsTaps, bestCps]);

  // Stopwatch effect
  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => setSwSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [swRunning]);

  const handleCpsTap = () => {
    if (cpsFinished) return;
    if (!cpsActive) {
      setCpsActive(true);
      setCpsTaps(1);
      setCpsTimeLeft(10);
      return;
    }
    setCpsTaps((c) => c + 1);
  };

  const resetCps = () => {
    if (cpsTimerRef.current) clearInterval(cpsTimerRef.current);
    setCpsActive(false);
    setCpsFinished(false);
    setCpsTaps(0);
    setCpsTimeLeft(10);
  };

  const rollRandomLoadout = () => {
    const weapons = ['M1887 + MP40', 'Woodpecker + UMP', 'AWM + M82B', 'GROZA + M1014', 'Desert Eagle + Bizon'];
    const chars = ['Tatsuya + Kelly + Hayato + Luna', 'Orion + Miguel + Jota + Kelly', 'DJ Alok + Caroline + Joseph + Hayato', 'Iris + Rafael + Maro + Laura'];
    const drops = ['Observatory (Bermuda)', 'Shipyard (Bermuda)', 'Pochinok (Bermuda)', 'Mill (Bermuda)', 'Brasilia (Purgatory)'];
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setRandomPick({
      weapon: pick(weapons),
      character: pick(chars),
      drop: pick(drops),
      challenge: pick(WHEEL_CHALLENGES),
    });
  };

  const creatorOutputs = useMemo(() => {
    const title =
      creatorTone === 'Hype'
        ? `INSANE ${creatorTopic.toUpperCase()} 🔥 | 99% Headshot Sensitivity & HUD (Must Watch)`
        : `How to Master ${creatorTopic} in Free Fire MAX — Complete Sensitivity & Drill Guide`;
    const bio = `⚡ ${creatorTopic} Specialist | 🎯 4-Finger Pro Claw | 🏆 FFIC / Scrims Grinder | 📩 DM for Paid Scrims & Collabs`;
    const hashtags = `#FreeFireMAX #TEPrimeGaming #OneTapHeadshot #${creatorTopic.replace(/\s+/g, '')} #FFIC #FFWS`;
    return { title, bio, hashtags };
  }, [creatorTopic, creatorTone]);

  const spinWheel = () => {
    if (wheelSpinning) return;
    setWheelSpinning(true);
    const chosenIdx = Math.floor(Math.random() * WHEEL_CHALLENGES.length);
    const extraTurns = 1080 + chosenIdx * 45;
    setWheelAngle((prev) => prev + extraTurns);
    setTimeout(() => {
      setWheelResult(WHEEL_CHALLENGES[chosenIdx]);
      setWheelSpinning(false);
    }, 900);
  };

  const handleQuizPick = (opt: string) => {
    if (quizPicked) return;
    setQuizPicked(opt);
    if (opt === QUIZ_QUESTIONS[quizIndex].answer) {
      setQuizScore((s) => s + 1);
    }
  };

  const nextQuizQuestion = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizDone(true);
      return;
    }
    setQuizIndex((i) => i + 1);
    setQuizPicked(null);
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizPicked(null);
    setQuizDone(false);
  };

  const handleMemoryTap = (cardId: number) => {
    const target = memoryDeck.find((c) => c.id === cardId);
    if (!target || target.flipped || target.matched || memorySelected.length >= 2) return;

    const updated = memoryDeck.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    const nextSel = [...memorySelected, cardId];
    setMemoryDeck(updated);
    setMemorySelected(nextSel);

    if (nextSel.length === 2) {
      setMemoryMoves((m) => m + 1);
      const [firstId, secondId] = nextSel;
      const first = updated.find((c) => c.id === firstId);
      const second = updated.find((c) => c.id === secondId);
      if (first && second && first.label === second.label) {
        setTimeout(() => {
          setMemoryDeck((curr) =>
            curr.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
            )
          );
          setMemorySelected([]);
        }, 350);
      } else {
        setTimeout(() => {
          setMemoryDeck((curr) =>
            curr.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setMemorySelected([]);
        }, 650);
      }
    }
  };

  const resetMemoryGame = () => {
    setMemoryDeck(
      [...MEMORY_CARDS_BASE, ...MEMORY_CARDS_BASE]
        .sort(() => Math.random() - 0.5)
        .map((label, idx) => ({ id: idx, label, flipped: false, matched: false }))
    );
    setMemorySelected([]);
    setMemoryMoves(0);
  };

  const castPollVote = (option: string) => {
    const next = { ...polls, [option]: (polls[option] || 0) + 1 };
    setPolls(next);
    try {
      localStorage.setItem(STORAGE_POLL_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const totalVotes = (Object.values(polls) as number[]).reduce((a, b) => a + b, 0) || 1;
  const matchedPairs = memoryDeck.filter((c) => c.matched).length / 2;

  return (
    <section className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-7">
      {/* Header & Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Gamepad2 className="w-6 h-6 text-amber-400" />
            <span>Pro Tools, Creator Suite &amp; Fun Zone</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Practice Crosshair visualizer, CPS reflex tester, YouTube/Insta creator tools, Spin Wheel &amp; Quiz Arena.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('pro-tools')}
            className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors ${
              subView === 'pro-tools'
                ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <Crosshair className="w-4 h-4" />
            <span>Pro Tools &amp; Creator</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('fun-zone')}
            className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors ${
              subView === 'fun-zone'
                ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <Laugh className="w-4 h-4" />
            <span>Fun &amp; Mini-Games</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: PRO TOOLS & CREATOR SUITE */}
      {subView === 'pro-tools' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Practice Crosshair Visualizer */}
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>Practice Crosshair Visualizer</span>
                </div>
                <span className="text-[10px] font-mono-tabular text-slate-400">
                  Visual Practice Guide Only
                </span>
              </div>

              <div className="h-36 rounded-xl bg-[#121722] border border-slate-800 flex items-center justify-center relative overflow-hidden">
                <div className="relative flex items-center justify-center">
                  {/* Top */}
                  <div
                    style={{
                      width: xhairThickness,
                      height: xhairSize,
                      backgroundColor: xhairColor,
                      transform: `translateY(-${xhairGap + xhairSize / 2}px)`,
                      position: 'absolute',
                    }}
                  />
                  {/* Bottom */}
                  <div
                    style={{
                      width: xhairThickness,
                      height: xhairSize,
                      backgroundColor: xhairColor,
                      transform: `translateY(${xhairGap + xhairSize / 2}px)`,
                      position: 'absolute',
                    }}
                  />
                  {/* Left */}
                  <div
                    style={{
                      width: xhairSize,
                      height: xhairThickness,
                      backgroundColor: xhairColor,
                      transform: `translateX(-${xhairGap + xhairSize / 2}px)`,
                      position: 'absolute',
                    }}
                  />
                  {/* Right */}
                  <div
                    style={{
                      width: xhairSize,
                      height: xhairThickness,
                      backgroundColor: xhairColor,
                      transform: `translateX(${xhairGap + xhairSize / 2}px)`,
                      position: 'absolute',
                    }}
                  />
                  {xhairCenterDot && (
                    <div
                      className="rounded-full"
                      style={{
                        width: Math.max(4, xhairThickness + 1),
                        height: Math.max(4, xhairThickness + 1),
                        backgroundColor: xhairColor,
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Color</label>
                  <div className="flex items-center gap-1.5">
                    {['#F59E0B', '#EF4444', '#10B981', '#FFFFFF'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Color ${c}`}
                        onClick={() => setXhairColor(c)}
                        className={`w-6 h-6 rounded-full border ${
                          xhairColor === c ? 'border-white scale-110' : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Size ({xhairSize}px)</label>
                  <input
                    type="range"
                    min={6}
                    max={30}
                    value={xhairSize}
                    onChange={(e) => setXhairSize(Number(e.target.value))}
                    className="prime-slider w-full"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Gap ({xhairGap}px)</label>
                  <input
                    type="range"
                    min={2}
                    max={18}
                    value={xhairGap}
                    onChange={(e) => setXhairGap(Number(e.target.value))}
                    className="prime-slider w-full"
                  />
                </div>
                <div className="flex flex-col justify-between">
                  <label className="block text-slate-400 mb-1">Thickness / Dot</label>
                  <button
                    type="button"
                    onClick={() => {
                      setXhairCenterDot((d) => !d);
                      setXhairThickness((t) => (t >= 4 ? 2 : t + 1));
                    }}
                    className="h-8 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-slate-200 text-[11px]"
                  >
                    Dot: {xhairCenterDot ? 'ON' : 'OFF'} · {xhairThickness}px
                  </button>
                </div>
              </div>
            </div>

            {/* CPS Reflex Tester + Stopwatch */}
            <div className="lg:col-span-6 space-y-5">
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Tap Speed / CPS Reflex Test (10s)</span>
                  </span>
                  <span className="text-xs font-mono-tabular text-emerald-400">
                    Best: {bestCps} CPS
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCpsTap}
                  className="w-full h-24 rounded-xl bg-[#121722] hover:border-amber-500 active:scale-[0.98] border border-slate-700 flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <span className="text-base font-bold text-white">
                    {cpsFinished
                      ? `Result: ${(cpsTaps / 10).toFixed(1)} Taps/Sec (${cpsTaps} Taps)`
                      : cpsActive
                      ? `TAP FAST! ${cpsTaps} Taps · ${cpsTimeLeft}s left`
                      : 'Tap Here Fast to Start 10s Test'}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Measures double-sniper &amp; sit-up gloo finger speed
                  </span>
                </button>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={resetCps}
                    className="px-3 py-1 rounded-lg bg-[#182030] text-xs text-slate-300 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset CPS</span>
                  </button>
                </div>
              </div>

              {/* Stopwatch & Random Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2.5">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-amber-400" />
                    <span>Drill Stopwatch</span>
                  </div>
                  <div className="text-2xl font-bold text-amber-400 font-mono-tabular">
                    {String(Math.floor(swSeconds / 60)).padStart(2, '0')}:
                    {String(swSeconds % 60).padStart(2, '0')}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSwRunning((r) => !r)}
                      className="flex-1 h-8 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                    >
                      {swRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSwRunning(false);
                        setSwSeconds(0);
                      }}
                      className="h-8 px-3 rounded-lg bg-[#182030] text-slate-300 text-xs"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                      <Dices className="w-3.5 h-3.5 text-amber-400" />
                      <span>Random Picker</span>
                    </span>
                    <button
                      type="button"
                      onClick={rollRandomLoadout}
                      className="text-[11px] text-amber-400 hover:underline font-semibold"
                    >
                      Roll Again
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-0.5">
                    <div>Guns: <strong className="text-white">{randomPick.weapon}</strong></div>
                    <div>Drop: <strong className="text-emerald-300">{randomPick.drop}</strong></div>
                    <div>Challenge: <strong className="text-amber-300">{randomPick.challenge}</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Creator Content Suite + Vocabulary Dictionary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>YouTube &amp; Instagram Creator Content Suite</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={creatorTopic}
                  onChange={(e) => setCreatorTopic(e.target.value)}
                  placeholder="Topic (e.g. M1887 One-Tap, CS Clutch)"
                  className="flex-1 h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white"
                />
                <div className="flex gap-1.5">
                  {(['Hype', 'Pro Tutorial'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCreatorTone(t)}
                      className={`px-3 h-9 rounded-lg text-xs font-medium ${
                        creatorTone === t
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'bg-[#121722] text-slate-300 border border-slate-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-slate-200">{creatorOutputs.title}</span>
                  <button
                    type="button"
                    onClick={() => onCopyText(creatorOutputs.title, 'Video Title')}
                    className="p-1.5 rounded bg-[#182030] text-amber-400 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-slate-300">{creatorOutputs.bio}</span>
                  <button
                    type="button"
                    onClick={() => onCopyText(creatorOutputs.bio, 'Insta Bio')}
                    className="p-1.5 rounded bg-[#182030] text-amber-400 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-amber-300 font-mono-tabular">{creatorOutputs.hashtags}</span>
                  <button
                    type="button"
                    onClick={() => onCopyText(creatorOutputs.hashtags, 'Hashtags')}
                    className="p-1.5 rounded bg-[#182030] text-amber-400 shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white">Esports &amp; Gaming Vocabulary</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {VOCABULARY_GLOSSARY.map((v) => (
                  <div key={v.term} className="p-3 rounded-lg bg-[#121722] border border-slate-800">
                    <div className="font-bold text-amber-400">{v.term}</div>
                    <p className="text-slate-300 mt-0.5 leading-relaxed">{v.def}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: FUN & TIMEPASS ZONE */}
      {subView === 'fun-zone' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Spin the Challenge Wheel */}
            <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4 text-center">
              <div className="text-sm font-semibold text-white flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 text-amber-400" />
                <span>Spin the Challenge Wheel</span>
              </div>
              <div className="flex justify-center py-2">
                <div
                  className="w-36 h-36 rounded-full border-4 border-amber-500 bg-gradient-to-tr from-amber-500/20 via-[#121722] to-rose-500/20 flex items-center justify-center transition-transform duration-700 ease-out relative"
                  style={{ transform: `rotate(${wheelAngle}deg)` }}
                >
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="absolute top-1.5 w-1 h-4 bg-amber-400 rounded" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 text-sm font-bold text-amber-400">
                {wheelResult}
              </div>
              <button
                type="button"
                onClick={spinWheel}
                disabled={wheelSpinning}
                className="w-full min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                {wheelSpinning ? 'Spinning...' : 'Spin Challenge Wheel'}
              </button>
            </div>

            {/* Free Fire Quiz Arena */}
            <div className="lg:col-span-7 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Free Fire Pro Quiz Arena</span>
                <span className="text-xs font-mono-tabular text-amber-400">
                  Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </span>
              </div>

              {quizDone ? (
                <div className="py-6 text-center space-y-3">
                  <div className="text-xl font-bold text-emerald-400">
                    Quiz Complete! Score: {quizScore} / {QUIZ_QUESTIONS.length}
                  </div>
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-xs"
                  >
                    Play Again
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400 font-mono-tabular">
                    Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {QUIZ_QUESTIONS[quizIndex].q}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {QUIZ_QUESTIONS[quizIndex].options.map((opt) => {
                      const isCorrect = opt === QUIZ_QUESTIONS[quizIndex].answer;
                      const isPicked = quizPicked === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleQuizPick(opt)}
                          className={`p-3 rounded-lg border text-xs text-left transition-colors ${
                            quizPicked
                              ? isCorrect
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-semibold'
                                : isPicked
                                ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                                : 'bg-[#121722] border-slate-800 text-slate-400'
                              : 'bg-[#121722] border-slate-700 hover:border-amber-500 text-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizPicked && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={nextQuizQuestion}
                        className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                      >
                        Next Question →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Memory Match Game + Daily Facts/Quotes + Community Polls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-sm font-semibold text-white">Gaming Memory Match</span>
                <div className="flex items-center gap-3 font-mono-tabular">
                  <span className="text-emerald-400">{matchedPairs}/6 Pairs</span>
                  <span className="text-slate-400">{memoryMoves} Moves</span>
                  <button
                    type="button"
                    onClick={resetMemoryGame}
                    className="text-amber-400 hover:underline font-sans font-semibold"
                  >
                    Restart
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {memoryDeck.map((card) => {
                  const visible = card.flipped || card.matched;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleMemoryTap(card.id)}
                      className={`h-14 rounded-lg border text-xs font-bold transition-all ${
                        card.matched
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                          : visible
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                          : 'bg-[#121722] border-slate-700 hover:border-slate-500 text-slate-500'
                      }`}
                    >
                      {visible ? card.label : '?'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {/* Fact / Roast / Excuse */}
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    Daily Fact, Excuse &amp; Squad Roast
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuoteIdx((i) => (i + 1) % FUN_QUOTES_FACTS.length)}
                    className="text-xs text-amber-400 hover:underline font-semibold"
                  >
                    Next Line →
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {FUN_QUOTES_FACTS[quoteIdx]}
                </p>
              </div>

              {/* Favourite Character Poll */}
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <Vote className="w-4 h-4 text-amber-400" />
                  <span>Favourite Rusher Poll ({totalVotes} Votes)</span>
                </div>
                <div className="space-y-2">
                  {Object.entries(polls).map(([name, count]) => {
                    const pct = Math.round(((count as number) / totalVotes) * 100);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => castPollVote(name)}
                        className="w-full text-left p-2.5 rounded-lg bg-[#121722] border border-slate-800 hover:border-amber-500/50 space-y-1 transition-colors"
                      >
                        <div className="flex justify-between text-xs font-mono-tabular">
                          <span className="text-white font-sans font-medium">{name}</span>
                          <span className="text-amber-400">{pct}% ({count})</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
