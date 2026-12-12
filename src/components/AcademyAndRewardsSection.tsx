import React, { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  Crown,
  Flame,
  Gift,
  HelpCircle,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ESPORTS_CIRCUITS,
  ESPORTS_ROADMAP_STAGES,
  ESPORTS_ROLE_BLUEPRINTS,
  OFFICIAL_POINT_TABLE,
} from '../data/esportsRoadmap';
import { STORAGE_BOOKMARKS_KEY, SavedBookmarkItem } from './WeaponsAndGlooSection';

interface AcademyAndRewardsSectionProps {
  onCopyText: (text: string, label?: string) => void;
  onJumpToTab?: (tab: 'sensitivity' | 'hud-training' | 'weapons-gloo' | 'aim-arena') => void;
}

type HubSubTab = 'esports' | 'academy' | 'rewards';

const STORAGE_ROADMAP_KEY = 'te_prime_esports_roadmap_v1';
const STORAGE_PLAN_30DAY_KEY = 'te_prime_30day_plan_v1';
const STORAGE_NOTES_KEY = 'te_prime_academy_notes_v1';
const STORAGE_PROGRESS_KEY = 'te_prime_player_progress_v1';

const ACADEMY_COURSES = [
  {
    level: 'Beginner',
    title: 'Zero-Recoil Foundation & Crosshair Discipline',
    duration: 'Day 1–7',
    lessons: [
      'White crosshair chest/neck level par rakhna seekho',
      'Training dummy par Straight Up Drag vs J-Drag fark samjho',
      '2-Finger se 3-Finger smooth transition setup',
    ],
  },
  {
    level: 'Intermediate',
    title: 'Fast Movement, Sit-Up Gloo & CS Clutch',
    duration: 'Week 2–3',
    lessons: [
      'Shot -> Weapon Switch -> Sprint 0.4s rhythm',
      'Instant Sit-Up Gloo aur V-Shape Double Gloo block',
      'CS Rank 1v2 cover isolation & grenade angles',
    ],
  },
  {
    level: 'Advanced',
    title: 'One-Tap Mastery & Double Sniper Switching',
    duration: 'Week 3–4',
    lessons: [
      'M1887 & Desert Eagle rotation drag timing',
      'AWM + M82B quick-switch scope-cancel shots',
      '4-Finger & 5-Finger Claw pro peeking angles',
    ],
  },
  {
    level: 'Pro / Esports',
    title: 'IGL Zone Calls, Split Loot & Tournament Mindset',
    duration: 'Month 2+',
    lessons: [
      'Zone 2–5 compound priority aur Launchpad routes',
      'Third-party timing aur FFIC/FFWS point calculation',
      'Calm squad comms & VOD death-review checklist',
    ],
  },
];

const PLAN_30_DAY_MILESTONES = [
  'Days 1–5: Lock Sensitivity + 4-Finger HUD (no changes for 5 days)',
  'Days 6–10: 500 Training Ground One-Tap & SMG Drag kills',
  'Days 11–15: Sit-Up Gloo Wall under 550ms in 50+ Lone Wolf rounds',
  'Days 16–20: Double Sniper & Jump-Peek movement drills',
  'Days 21–25: 15 Full CS Rank / Scrim matches tracking Headshot % & DMG',
  'Days 26–30: Tournament Simulation + VOD Review of final zone clutches',
];

const WEAKNESS_QUIZ = [
  {
    id: 'q1',
    question: 'Aapki sabse zyada bullets kahan miss hoti hain?',
    options: [
      { label: 'Chest par lock ho jati hain (head nahi lagta)', fix: 'drag' },
      { label: 'Head ke upar hawa me nikal jati hain', fix: 'recoil' },
      { label: 'Close range me enemy pehle knock kar deta hai', fix: 'gloo' },
    ],
  },
  {
    id: 'q2',
    question: 'BR Rank / Scrims me aap kab sabse zyada wipe hote ho?',
    options: [
      { label: 'Zone aate waqt open ground me', fix: 'zone' },
      { label: 'Squad fights me bina callouts ke push karne par', fix: 'comms' },
      { label: '1v1 close gunfight me', fix: 'drag' },
    ],
  },
  {
    id: 'q3',
    question: 'Aapka Gloo Wall placement kitna fast hai?',
    options: [
      { label: 'Fire ke baad slow lagta hai / khade-khade lagta hai', fix: 'gloo' },
      { label: 'Fast lagta hai par aim miss hota hai', fix: 'drag' },
      { label: 'Sahi hai par long-range recoil hilta hai', fix: 'recoil' },
    ],
  },
];

interface PlayerProgressState {
  xp: number;
  streakDays: number[];
  dailyMissionsDone: number[];
  sampleIgn: string;
  sampleUid: string;
  sampleRole: string;
}

const DAILY_MISSIONS = [
  { label: 'Complete 15 mins Aim Arena Practice', xp: 40 },
  { label: 'Test Sensitivity & Save a Profile', xp: 30 },
  { label: 'Practice 10 Sit-Up Gloo Sequences', xp: 50 },
  { label: 'Log 1 Match in Stats Tracker', xp: 35 },
  { label: 'Review 1 Esports Roadmap Stage', xp: 25 },
];

export const AcademyAndRewardsSection: React.FC<AcademyAndRewardsSectionProps> = ({
  onCopyText,
  onJumpToTab,
}) => {
  const [subTab, setSubTab] = useState<HubSubTab>('esports');

  // Esports Roadmap state
  const [roadmapDone, setRoadmapDone] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ROADMAP_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Training Academy state
  const [planDone, setPlanDone] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PLAN_30DAY_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_NOTES_KEY) ?? '';
    } catch {
      return '';
    }
  });

  // Rewards, XP & Bookmarks state
  const [progress, setProgress] = useState<PlayerProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (raw) return JSON.parse(raw) as PlayerProgressState;
    } catch {
      // ignore
    }
    return {
      xp: 120,
      streakDays: [1],
      dailyMissionsDone: [],
      sampleIgn: 'TE丨PRIME_KING',
      sampleUid: '2145987610',
      sampleRole: 'Entry Rusher',
    };
  });

  const [bookmarks, setBookmarks] = useState<SavedBookmarkItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as SavedBookmarkItem[]) : [];
    } catch {
      return [];
    }
  });

  const toggleRoadmapStep = (stepKey: string) => {
    const next = roadmapDone.includes(stepKey)
      ? roadmapDone.filter((k) => k !== stepKey)
      : [...roadmapDone, stepKey];
    setRoadmapDone(next);
    try {
      localStorage.setItem(STORAGE_ROADMAP_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const togglePlanMilestone = (idx: number) => {
    const next = planDone.includes(idx)
      ? planDone.filter((i) => i !== idx)
      : [...planDone, idx];
    setPlanDone(next);
    try {
      localStorage.setItem(STORAGE_PLAN_30DAY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveNotes = (val: string) => {
    setNotes(val);
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, val);
    } catch {
      // ignore
    }
  };

  const updateProgress = (updater: (prev: PlayerProgressState) => PlayerProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleClaimDay = (day: number) => {
    if (progress.streakDays.includes(day)) return;
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + day * 25,
      streakDays: [...prev.streakDays, day],
    }));
  };

  const handleToggleMission = (idx: number, xpReward: number) => {
    const already = progress.dailyMissionsDone.includes(idx);
    updateProgress((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp + (already ? -xpReward : xpReward)),
      dailyMissionsDone: already
        ? prev.dailyMissionsDone.filter((i) => i !== idx)
        : [...prev.dailyMissionsDone, idx],
    }));
  };

  const handleDeleteBookmark = (id: string) => {
    const next = bookmarks.filter((b) => b.id !== id);
    setBookmarks(next);
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const quizRecommendation = useMemo(() => {
    const values = Object.values(quizAnswers);
    if (values.length === 0) return null;
    const counts: Record<string, number> = {};
    values.forEach((v) => {
      counts[v] = (counts[v] || 0) + 1;
    });
    const topFix = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];

    if (topFix === 'drag') {
      return {
        title: 'Focus: White Crosshair + Rotation Drag',
        action: 'General 190–198 aur Fire Button 42%–46% set karke Aim Arena me 50 targets hit karein.',
        tab: 'aim-arena' as const,
      };
    }
    if (topFix === 'recoil') {
      return {
        title: 'Focus: Over-Drag Control & Scope Sensitivity',
        action: 'Red Dot aur 2x Scope 6 points kam karein aur 3-bullet burst practice karein.',
        tab: 'sensitivity' as const,
      };
    }
    if (topFix === 'gloo') {
      return {
        title: 'Focus: Instant Sit-Up Gloo Timing',
        action: 'Weapons & Gloo tab me jakar Sit-Up Gloo Speed Pad par <550ms timing lock karein.',
        tab: 'weapons-gloo' as const,
      };
    }
    if (topFix === 'zone') {
      return {
        title: 'Focus: Zone Rotation & Compound Hold',
        action: 'Map Strategy tab me Bermuda Zone 2→4 Launchpad aur Vehicle routes follow karein.',
        tab: 'hud-training' as const,
      };
    }
    return {
      title: 'Focus: Squad Callouts & Role Synergy',
      action: 'Esports Roadmap me IGL aur Rusher comms blueprint squad ke saath practice karein.',
      tab: 'hud-training' as const,
    };
  }, [quizAnswers]);

  const levelInfo = useMemo(() => {
    const level = Math.floor(progress.xp / 150) + 1;
    const currentXpInLevel = progress.xp % 150;
    const pct = Math.round((currentXpInLevel / 150) * 100);
    return { level, currentXpInLevel, pct };
  }, [progress.xp]);

  const totalRoadmapTasks = ESPORTS_ROADMAP_STAGES.reduce((acc, s) => acc + s.checklist.length, 0);

  return (
    <section className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-7">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Compass className="w-6 h-6 text-amber-400" />
            <span>Esports Roadmap (FFIC · FFWS · FFMAI), Academy &amp; Rewards</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Zero se FFIC / FFWS / FFMAI Esports pro banne ka poora roadmap, training courses aur daily XP rewards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'esports', label: 'Esports Roadmap', icon: Trophy },
              { id: 'academy', label: 'Training Academy', icon: BookOpen },
              { id: 'rewards', label: 'Daily XP & Bookmarks', icon: Gift },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                  subTab === t.id
                    ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                    : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: FULL ESPORTS ROADMAP (FFIC · FFWS · FFMAI) */}
      {subTab === 'esports' && (
        <div className="space-y-8">
          {/* Major Circuits: FFIC, FFWS, FFMAI */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {ESPORTS_CIRCUITS.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-amber-400 font-mono-tabular">
                      {c.shortName}
                    </span>
                    <span className="text-[11px] text-slate-400">{c.level}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{c.fullName}</div>
                  <div className="text-xs text-emerald-300 font-medium">{c.pathway}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong className="text-slate-200">Format:</strong> {c.format}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <strong className="text-slate-300">Rules:</strong> {c.eligibility}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 text-xs text-amber-200/90">
                  Pro Tip: {c.proTip}
                </div>
              </div>
            ))}
          </div>

          {/* 6-Stage Esports Progression Checklist */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Complete 6-Stage Pro Esports Player Roadmap
                </h3>
                <p className="text-xs text-slate-400">
                  Har step complete karke tick karein — beginner se Tier-1 LAN player tak ka full blueprint.
                </p>
              </div>
              <span className="text-xs font-mono-tabular text-emerald-400">
                {roadmapDone.length} / {totalRoadmapTasks} Milestones Completed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ESPORTS_ROADMAP_STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono-tabular text-amber-400">
                        {stage.timeframe} · {stage.focusArea}
                      </div>
                      <h4 className="text-base font-bold text-white mt-0.5">{stage.title}</h4>
                    </div>
                    <Flame className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                  </div>

                  <div className="space-y-1.5">
                    {stage.checklist.map((item, idx) => {
                      const key = `${stage.id}-${idx}`;
                      const checked = roadmapDone.includes(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleRoadmapStep(key)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-start justify-between gap-2 transition-colors ${
                            checked
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                              : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <span>{item}</span>
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              checked ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span className="text-amber-300 font-semibold">Target Goal: </span>
                    {stage.deliverable}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Squad Roles Blueprint + Official Point Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-3">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                <span>Esports 4-Man Squad Roles &amp; Comms Matrix</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {ESPORTS_ROLE_BLUEPRINTS.map((rb) => (
                  <div
                    key={rb.role}
                    className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2 text-xs"
                  >
                    <div className="text-sm font-bold text-amber-400">{rb.role}</div>
                    <p className="text-slate-300">{rb.primaryDuty}</p>
                    <div className="font-mono-tabular text-slate-400">
                      Guns: <span className="text-white">{rb.weapons}</span>
                    </div>
                    <div className="text-slate-400">
                      Skills: <span className="text-emerald-300">{rb.activeSkill}</span> +{' '}
                      <span className="text-slate-200">{rb.passiveCombo}</span> ({rb.pet})
                    </div>
                    <div className="p-2 rounded bg-[#121722] text-slate-300">
                      Comms: {rb.commsRule}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white">
                Official FFIC / FFWS Point Table
              </div>
              <p className="text-xs text-slate-400">
                1 Elimination = <strong className="text-amber-400">+1 Point</strong> · Tie-breaker:
                Booyah Count → Placement Points → Kills → Last Match Placement.
              </p>
              <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg bg-[#121722] text-xs font-mono-tabular">
                {OFFICIAL_POINT_TABLE.map((row) => (
                  <div key={row.rank} className="px-3.5 py-2 flex items-center justify-between">
                    <span className="text-slate-300">{row.rank}</span>
                    <span className="text-amber-400 font-bold">{row.pts} Pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TRAINING ACADEMY */}
      {subTab === 'academy' && (
        <div className="space-y-7">
          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ACADEMY_COURSES.map((course) => (
              <div
                key={course.title}
                className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-400">{course.level}</span>
                  <span className="font-mono-tabular text-slate-400">{course.duration}</span>
                </div>
                <div className="text-sm font-bold text-white">{course.title}</div>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                  {course.lessons.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Weakness Finder Quiz + 30-Day Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>Player Weakness Finder Quiz</span>
              </div>
              <div className="space-y-4">
                {WEAKNESS_QUIZ.map((q) => (
                  <div key={q.id} className="space-y-2">
                    <div className="text-xs font-medium text-slate-200">{q.question}</div>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const selected = quizAnswers[q.id] === opt.fix;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.fix }))
                            }
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                              selected
                                ? 'bg-amber-500/15 border-amber-500 text-amber-200 font-medium'
                                : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {quizRecommendation && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 space-y-2">
                  <div className="text-sm font-bold text-emerald-300">
                    {quizRecommendation.title}
                  </div>
                  <p className="text-xs text-slate-200">{quizRecommendation.action}</p>
                  {onJumpToTab && (
                    <button
                      type="button"
                      onClick={() => onJumpToTab(quizRecommendation.tab)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Recommended Tool Kholo →
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-5">
              {/* 30-Day Improvement Plan */}
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    30-Day Pro Improvement Roadmap
                  </span>
                  <span className="text-xs font-mono-tabular text-emerald-400">
                    {planDone.length} / {PLAN_30_DAY_MILESTONES.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {PLAN_30_DAY_MILESTONES.map((step, idx) => {
                    const done = planDone.includes(idx);
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => togglePlanMilestone(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                          done
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                            : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span>{step}</span>
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            done ? 'text-emerald-400' : 'text-slate-600'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal Improvement Notes */}
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-amber-400" />
                    <span>Personal Improvement Notes</span>
                  </span>
                  <span className="text-[11px] text-slate-400">Auto-saved locally</span>
                </div>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => saveNotes(e.target.value)}
                  placeholder="Apni sensitivity tweaks, scrim mistakes, ya custom goals yahan note karein..."
                  className="w-full p-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: DAILY REWARDS, XP & BOOKMARKS */}
      {subTab === 'rewards' && (
        <div className="space-y-7">
          {/* Level & XP Bar */}
          <div className="p-5 rounded-xl bg-[#0B0E14] border border-amber-500/40 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Crown className="w-5 h-5 text-amber-400" />
                <div>
                  <div className="text-base font-bold text-white">
                    TE Prime Player Level {levelInfo.level}
                  </div>
                  <div className="text-xs text-slate-400 font-mono-tabular">
                    Total XP: {progress.xp} · Streak Days: {progress.streakDays.length}/7
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono-tabular text-amber-400">
                {levelInfo.currentXpInLevel} / 150 XP to Next Level
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{ width: `${levelInfo.pct}%` }}
              />
            </div>
          </div>

          {/* 7-Day Check-In + Daily Missions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>7-Day Daily Check-In Streak</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const claimed = progress.streakDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleClaimDay(day)}
                      className={`p-3 rounded-xl border text-center transition-colors ${
                        claimed
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                          : 'bg-[#121722] border-slate-700 hover:border-amber-500 text-white'
                      }`}
                    >
                      <div className="text-[11px] font-mono-tabular">Day {day}</div>
                      <div className="text-xs font-bold mt-1">+{day * 25} XP</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {claimed ? 'Claimed' : 'Tap'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-white">Unlockable Practice Badges</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { name: 'Warmup Grinder', req: progress.xp >= 150 },
                    { name: 'Streak Warrior', req: progress.streakDays.length >= 3 },
                    { name: 'Roadmap Explorer', req: roadmapDone.length >= 3 },
                    { name: 'Prime Elite', req: levelInfo.level >= 3 },
                  ].map((b) => (
                    <div
                      key={b.name}
                      className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                        b.req
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                          : 'bg-[#121722] border-slate-800 text-slate-500'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span>{b.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white">Daily XP Missions</div>
              <div className="space-y-2">
                {DAILY_MISSIONS.map((m, idx) => {
                  const done = progress.dailyMissionsDone.includes(idx);
                  return (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => handleToggleMission(idx, m.xp)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                          : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span>{m.label}</span>
                      <span className="font-mono-tabular text-amber-400 shrink-0">
                        +{m.xp} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Saved Bookmarks + Sample Player ID Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-amber-400" />
                  <span>Saved Tips Bookmarks ({bookmarks.length})</span>
                </span>
              </div>
              {bookmarks.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  Abhi koi Tip bookmark nahi hai. Weapons &amp; Gloo → Tips &amp; Tricks tab me kisi bhi tip par Bookmark dabayein.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {bookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-lg bg-[#121722] border border-slate-800 flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="text-amber-400 font-semibold">{b.category}</div>
                        <div className="text-white font-bold mt-0.5">{b.title}</div>
                        <p className="text-slate-300 mt-1">{b.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBookmark(b.id)}
                        aria-label="Remove bookmark"
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sample Entertainment Player ID Card */}
            <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>Custom Player ID Card</span>
                </span>
                <span className="text-[10px] font-mono-tabular text-amber-300">
                  SAMPLE / ENTERTAINMENT CARD
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <input
                  type="text"
                  value={progress.sampleIgn}
                  onChange={(e) =>
                    updateProgress((p) => ({ ...p, sampleIgn: e.target.value }))
                  }
                  placeholder="IGN"
                  className="h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={progress.sampleUid}
                  onChange={(e) =>
                    updateProgress((p) => ({ ...p, sampleUid: e.target.value }))
                  }
                  placeholder="UID"
                  className="h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                />
                <input
                  type="text"
                  value={progress.sampleRole}
                  onChange={(e) =>
                    updateProgress((p) => ({ ...p, sampleRole: e.target.value }))
                  }
                  placeholder="Role"
                  className="h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white"
                />
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-br from-[#1A1308] via-[#121722] to-[#0B0E14] border border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-amber-400 font-mono-tabular">
                  <span>TE PRIME ESPORTS ID · SAMPLE</span>
                  <span>LVL {levelInfo.level}</span>
                </div>
                <div className="text-lg font-bold text-white">{progress.sampleIgn}</div>
                <div className="text-xs text-slate-300 font-mono-tabular">
                  UID: {progress.sampleUid} · {progress.sampleRole}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    `IGN: ${progress.sampleIgn} | UID: ${progress.sampleUid} | Role: ${progress.sampleRole} | TE Prime Level ${levelInfo.level}`,
                    'Player ID Card'
                  )
                }
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-xs text-slate-200 border border-slate-700 font-medium"
              >
                Copy Player ID Details
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
