import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Calculator,
  CheckCircle2,
  Clock,
  Crosshair,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';

type StatsTab = 'kd' | 'headshot' | 'tracker' | 'rank-calc';

interface MatchEntry {
  id: string;
  mode: 'BR Rank' | 'CS Rank' | 'CS Custom' | 'Lone Wolf';
  kills: number;
  headshots: number;
  damage: number;
  result: 'Booyah' | 'Loss';
  dateLabel: string;
}

const STORAGE_MATCH_TRACKER_KEY = 'te_prime_match_tracker_v1';
const STORAGE_RANK_CHECKLIST_KEY = 'te_prime_rank_checklist_v1';

const RANK_TIERS_GUIDE = [
  { tier: 'Bronze → Silver', rp: '0 – 1300 RP', tip: 'Loot fast + basic SMG/AR spray control seekho.' },
  { tier: 'Gold → Platinum', rp: '1301 – 2100 RP', tip: 'Vehicle rotation aur Level 2+ vest ke bina open rush avoid karo.' },
  { tier: 'Diamond I–IV', rp: '2101 – 3199 RP', tip: 'Third-party fights time karo, early hot-drop sirf 100% confident squad par.' },
  { tier: 'Heroic', rp: '3200 – 5999 RP', tip: 'Top-10 guarantee + 2–3 kills per game consistency sabse fast RP deti hai.' },
  { tier: 'Grandmaster', rp: '6000+ RP', tip: 'Fixed 4-man squad roles (Rusher, IGL, Sniper, Support) + Falco/Waggor mandatory.' },
];

const DAILY_RANK_MISSIONS = [
  '20 mins Training Ground aim warmup before Rank',
  'Minimum 3 Gloo Walls + Vest Lv2 before engaging mid-game',
  'Play Daily First Win Bonus match safely for +20 RP',
  'Never push uphill without cover or smoke/gloo',
  'Stop pushing after 2 consecutive minus matches (reset focus)',
];

export const GamingStatsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StatsTab>('kd');

  // KD Calculator State
  const [kdKills, setKdKills] = useState<number>(245);
  const [kdMatches, setKdMatches] = useState<number>(80);
  const [kdWins, setKdWins] = useState<number>(22);
  const [kdMode, setKdMode] = useState<'BR Rank' | 'CS Rank'>('BR Rank');

  // Headshot % Calculator State
  const [hsHeadshots, setHsHeadshots] = useState<number>(138);
  const [hsTotalKills, setHsTotalKills] = useState<number>(240);
  const [hsWeaponClass, setHsWeaponClass] = useState<
    'SMG / AR' | 'One-Tap (Deagle/M1887)' | 'Sniper'
  >('One-Tap (Deagle/M1887)');

  // Rank & Extra Calculators State
  const [currentRp, setCurrentRp] = useState<number>(2650);
  const [targetRp, setTargetRp] = useState<number>(3200);
  const [avgRpPerMatch, setAvgRpPerMatch] = useState<number>(34);

  const [tourneyPlacement, setTourneyPlacement] = useState<number>(1);
  const [tourneyKills, setTourneyKills] = useState<number>(11);
  const [killPointWeight, setKillPointWeight] = useState<number>(1);

  const [squadDamage, setSquadDamage] = useState<number>(8400);
  const [squadPlayers, setSquadPlayers] = useState<number>(4);

  const [screenResWidth, setScreenResWidth] = useState<number>(1080);
  const [screenResHeight, setScreenResHeight] = useState<number>(2400);
  const [screenInches, setScreenInches] = useState<number>(6.67);

  const [sessionMinutes, setSessionMinutes] = useState<number>(90);

  const [rankChecklistDone, setRankChecklistDone] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RANK_CHECKLIST_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  // Match Performance Tracker State
  const [matches, setMatches] = useState<MatchEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MATCH_TRACKER_KEY);
      return raw ? (JSON.parse(raw) as MatchEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [newMode, setNewMode] = useState<MatchEntry['mode']>('CS Rank');
  const [newKills, setNewKills] = useState<string>('8');
  const [newHeadshots, setNewHeadshots] = useState<string>('5');
  const [newDamage, setNewDamage] = useState<string>('3200');
  const [newResult, setNewResult] = useState<MatchEntry['result']>('Booyah');

  const kdMetrics = useMemo(() => {
    const safeMatches = Math.max(1, kdMatches);
    const safeWins = Math.min(kdWins, safeMatches);
    const deaths = Math.max(1, safeMatches - safeWins);
    const kdRatio = kdKills / deaths;
    const avgKills = kdKills / safeMatches;
    const winRate = (safeWins / safeMatches) * 100;

    let rankRating = 'Solid Grinder';
    if (kdRatio >= 4.5) rankRating = 'Esports / Grandmaster Tier';
    else if (kdRatio >= 3.0) rankRating = 'Heroic Pro Rusher';
    else if (kdRatio >= 2.0) rankRating = 'Aggressive Rank Pusher';

    return {
      deaths,
      kdRatio: kdRatio.toFixed(2),
      avgKills: avgKills.toFixed(2),
      winRate: winRate.toFixed(1),
      rankRating,
    };
  }, [kdKills, kdMatches, kdWins]);

  const hsMetrics = useMemo(() => {
    const safeKills = Math.max(1, hsTotalKills);
    const clampedHs = Math.min(Math.max(0, hsHeadshots), safeKills);
    const hsPercent = (clampedHs / safeKills) * 100;
    const bodyPercent = 100 - hsPercent;

    let tier = 'Balanced Aim';
    if (hsPercent >= 65) tier = 'Red-Number One-Tap Demon';
    else if (hsPercent >= 48) tier = 'Pro Drag Headshotter';
    else if (hsPercent >= 32) tier = 'Consistent Rank Finisher';

    return {
      clampedHs,
      safeKills,
      hsPercent: hsPercent.toFixed(1),
      bodyPercent: bodyPercent.toFixed(1),
      tier,
    };
  }, [hsHeadshots, hsTotalKills]);

  const trackerSummary = useMemo(() => {
    if (matches.length === 0) {
      return {
        totalMatches: 0,
        booyahRate: '0.0%',
        avgKills: '0.0',
        hsRate: '0.0%',
        avgDamage: '0',
      };
    }
    const wins = matches.filter((m) => m.result === 'Booyah').length;
    const totalKills = matches.reduce((sum, m) => sum + m.kills, 0);
    const totalHs = matches.reduce((sum, m) => sum + m.headshots, 0);
    const totalDmg = matches.reduce((sum, m) => sum + m.damage, 0);

    return {
      totalMatches: matches.length,
      booyahRate: `${((wins / matches.length) * 100).toFixed(1)}%`,
      avgKills: (totalKills / matches.length).toFixed(1),
      hsRate: totalKills > 0 ? `${((totalHs / totalKills) * 100).toFixed(1)}%` : '0.0%',
      avgDamage: `${Math.round(totalDmg / matches.length)}`,
    };
  }, [matches]);

  const extraCalcResults = useMemo(() => {
    const rpDiff = Math.max(0, targetRp - currentRp);
    const matchesNeeded = rpDiff === 0 ? 0 : Math.ceil(rpDiff / Math.max(1, avgRpPerMatch));
    const estHours = ((matchesNeeded * 16) / 60).toFixed(1);

    const placementTable = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0];
    const placementPts = placementTable[Math.min(11, Math.max(0, tourneyPlacement - 1))] ?? 0;
    const totalTourneyPts = placementPts + tourneyKills * killPointWeight;

    const perPlayerDmg = Math.round(squadDamage / Math.max(1, squadPlayers));

    const diagPixels = Math.sqrt(screenResWidth ** 2 + screenResHeight ** 2);
    const ppi = Math.round(diagPixels / Math.max(4, screenInches));
    const suggestedDpi = ppi > 410 ? '480 – 560 DPI' : '420 – 480 DPI';

    const rankedBlocks = Math.max(1, Math.floor(sessionMinutes / 20));
    const recommendedBreakMins = Math.max(5, Math.round(sessionMinutes / 12));

    return {
      rpDiff,
      matchesNeeded,
      estHours,
      placementPts,
      totalTourneyPts,
      perPlayerDmg,
      ppi,
      suggestedDpi,
      rankedBlocks,
      recommendedBreakMins,
    };
  }, [
    currentRp,
    targetRp,
    avgRpPerMatch,
    tourneyPlacement,
    tourneyKills,
    killPointWeight,
    squadDamage,
    squadPlayers,
    screenResWidth,
    screenResHeight,
    screenInches,
    sessionMinutes,
  ]);

  const persistMatches = (next: MatchEntry[]) => {
    setMatches(next);
    try {
      localStorage.setItem(STORAGE_MATCH_TRACKER_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage limits
    }
  };

  const toggleRankMission = (idx: number) => {
    const next = rankChecklistDone.includes(idx)
      ? rankChecklistDone.filter((i) => i !== idx)
      : [...rankChecklistDone, idx];
    setRankChecklistDone(next);
    try {
      localStorage.setItem(STORAGE_RANK_CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleLogMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const kills = Math.max(0, Math.min(99, Number(newKills) || 0));
    const headshots = Math.max(0, Math.min(kills, Number(newHeadshots) || 0));
    const damage = Math.max(0, Math.min(50000, Number(newDamage) || 0));

    const entry: MatchEntry = {
      id: `${Date.now()}`,
      mode: newMode,
      kills,
      headshots,
      damage,
      result: newResult,
      dateLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    persistMatches([entry, ...matches].slice(0, 30));
  };

  const handleDeleteMatch = (id: string) => {
    persistMatches(matches.filter((m) => m.id !== id));
  };

  return (
    <section
      id="gaming-stats"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-amber-400" />
            <span>Gaming Stats, Rank Push &amp; Calculators</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            K/D ratio, Headshot %, Match tracker, Rank Push planner, Tournament points aur DPI/PPI calculator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'kd', label: 'KD Calculator', icon: Trophy },
              { id: 'headshot', label: 'Headshot %', icon: Crosshair },
              { id: 'tracker', label: 'Match Tracker', icon: Activity },
              { id: 'rank-calc', label: 'Rank & Calculators', icon: Calculator },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                    : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: KD Calculator */}
      {activeTab === 'kd' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-[#0B0E14] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">Career Inputs</span>
              <div className="flex items-center gap-1.5">
                {(['BR Rank', 'CS Rank'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setKdMode(m)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      kdMode === m
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                        : 'bg-[#121722] text-slate-400 border-slate-800'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="kd-kills" className="block text-xs text-slate-400 mb-1">
                  Total Kills
                </label>
                <input
                  id="kd-kills"
                  type="number"
                  min={0}
                  max={999999}
                  value={kdKills}
                  onChange={(e) => setKdKills(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#121722] border border-slate-700 text-white font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="kd-matches" className="block text-xs text-slate-400 mb-1">
                    Matches Played
                  </label>
                  <input
                    id="kd-matches"
                    type="number"
                    min={1}
                    max={99999}
                    value={kdMatches}
                    onChange={(e) => setKdMatches(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#121722] border border-slate-700 text-white font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label htmlFor="kd-wins" className="block text-xs text-slate-400 mb-1">
                    Booyah / Wins
                  </label>
                  <input
                    id="kd-wins"
                    type="number"
                    min={0}
                    max={kdMatches}
                    value={kdWins}
                    onChange={(e) =>
                      setKdWins(Math.max(0, Math.min(kdMatches, Number(e.target.value) || 0)))
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#121722] border border-slate-700 text-white font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
              <div className="p-4">
                <div className="text-xs text-slate-400">True K/D Ratio</div>
                <div className="text-2xl font-bold text-amber-400 font-mono-tabular mt-1">
                  {kdMetrics.kdRatio}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">Kills / Match</div>
                <div className="text-2xl font-bold text-white font-mono-tabular mt-1">
                  {kdMetrics.avgKills}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">Win Rate</div>
                <div className="text-2xl font-bold text-emerald-400 font-mono-tabular mt-1">
                  {kdMetrics.winRate}%
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">Total Deaths</div>
                <div className="text-2xl font-bold text-slate-300 font-mono-tabular mt-1">
                  {kdMetrics.deaths}
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-white">
                  {kdMode} Performance Rating: {kdMetrics.rankRating}
                </div>
                <p className="text-xs sm:text-sm text-slate-400">
                  {Number(kdMetrics.kdRatio) >= 3
                    ? 'Aapka K/D tournament aur Guild test squads ke liye top tier par hai. Consistency maintain karne ke liye CS Custom drills continue rakhein.'
                    : 'Survival rate aur 1v1 finishing improve karne ke liye Booyah focus aur close-range SMG drag accuracy par practice karein.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Headshot % Calculator */}
      {activeTab === 'headshot' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-[#0B0E14] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="text-sm font-semibold text-white">Headshot Ratio Inputs</div>

            <div className="space-y-3">
              <div>
                <label htmlFor="hs-total" className="block text-xs text-slate-400 mb-1">
                  Total Kills
                </label>
                <input
                  id="hs-total"
                  type="number"
                  min={1}
                  max={999999}
                  value={hsTotalKills}
                  onChange={(e) => setHsTotalKills(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#121722] border border-slate-700 text-white font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label htmlFor="hs-headshots" className="block text-xs text-slate-400 mb-1">
                  Headshot Kills
                </label>
                <input
                  id="hs-headshots"
                  type="number"
                  min={0}
                  max={hsTotalKills}
                  value={hsHeadshots}
                  onChange={(e) =>
                    setHsHeadshots(Math.max(0, Math.min(hsTotalKills, Number(e.target.value) || 0)))
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-[#121722] border border-slate-700 text-white font-mono-tabular text-sm focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <div className="text-xs text-slate-400 mb-1.5">Primary Weapon Category</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {(['One-Tap (Deagle/M1887)', 'SMG / AR', 'Sniper'] as const).map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setHsWeaponClass(cls)}
                      className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border transition-colors ${
                        hsWeaponClass === cls
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                          : 'bg-[#121722] text-slate-400 border-slate-800'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
              <div className="p-4">
                <div className="text-xs text-slate-400">Headshot Rate</div>
                <div className="text-2xl font-bold text-rose-400 font-mono-tabular mt-1">
                  {hsMetrics.hsPercent}%
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">Body / Finish Rate</div>
                <div className="text-2xl font-bold text-slate-300 font-mono-tabular mt-1">
                  {hsMetrics.bodyPercent}%
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">Aim Tier</div>
                <div className="text-sm font-bold text-amber-400 mt-1.5">{hsMetrics.tier}</div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">
                  Red-Number vs Body Split ({hsWeaponClass})
                </span>
                <span className="font-mono-tabular text-amber-400">
                  {hsMetrics.clampedHs} HS / {hsMetrics.safeKills} Kills
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-rose-500 h-full transition-all"
                  style={{ width: `${hsMetrics.hsPercent}%` }}
                />
                <div
                  className="bg-slate-600 h-full transition-all"
                  style={{ width: `${hsMetrics.bodyPercent}%` }}
                />
              </div>
              <p className="text-xs text-slate-400">
                {hsWeaponClass === 'One-Tap (Deagle/M1887)'
                  ? 'One-Tap profile mein 60%+ Headshot rate pro benchmark mana jata hai — J-Drag ke saath Fire Button 42%–46% rakhein.'
                  : hsWeaponClass === 'Sniper'
                  ? 'Double Sniper mein body + quick switch ke saath 35%+ Headshot rate strong mana jata hai.'
                  : 'SMG/AR spray mein 45%+ Headshot rate ke liye white crosshair neck level se upar drag karein.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Match Performance Tracker */}
      {activeTab === 'tracker' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
            <div className="p-4">
              <div className="text-[11px] text-slate-400">Logged Matches</div>
              <div className="text-lg font-bold text-white font-mono-tabular mt-0.5">
                {trackerSummary.totalMatches}
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-slate-400">Booyah Rate</div>
              <div className="text-lg font-bold text-emerald-400 font-mono-tabular mt-0.5">
                {trackerSummary.booyahRate}
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-slate-400">Avg Kills</div>
              <div className="text-lg font-bold text-amber-400 font-mono-tabular mt-0.5">
                {trackerSummary.avgKills}
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-slate-400">Headshot %</div>
              <div className="text-lg font-bold text-rose-400 font-mono-tabular mt-0.5">
                {trackerSummary.hsRate}
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-slate-400">Avg Damage</div>
              <div className="text-lg font-bold text-white font-mono-tabular mt-0.5">
                {trackerSummary.avgDamage}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleLogMatch}
            className="p-4 sm:p-5 rounded-xl bg-[#0B0E14] border border-slate-800 grid grid-cols-2 sm:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label htmlFor="match-mode" className="block text-[11px] text-slate-400 mb-1">
                Mode
              </label>
              <select
                id="match-mode"
                value={newMode}
                onChange={(e) => setNewMode(e.target.value as MatchEntry['mode'])}
                className="w-full h-10 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="CS Rank">CS Rank</option>
                <option value="BR Rank">BR Rank</option>
                <option value="CS Custom">CS Custom</option>
                <option value="Lone Wolf">Lone Wolf</option>
              </select>
            </div>
            <div>
              <label htmlFor="match-kills" className="block text-[11px] text-slate-400 mb-1">
                Kills
              </label>
              <input
                id="match-kills"
                type="number"
                min={0}
                max={99}
                value={newKills}
                onChange={(e) => setNewKills(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="match-hs" className="block text-[11px] text-slate-400 mb-1">
                Headshots
              </label>
              <input
                id="match-hs"
                type="number"
                min={0}
                max={99}
                value={newHeadshots}
                onChange={(e) => setNewHeadshots(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="match-dmg" className="block text-[11px] text-slate-400 mb-1">
                Damage
              </label>
              <input
                id="match-dmg"
                type="number"
                min={0}
                max={50000}
                value={newDamage}
                onChange={(e) => setNewDamage(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label htmlFor="match-result" className="block text-[11px] text-slate-400 mb-1">
                Result
              </label>
              <select
                id="match-result"
                value={newResult}
                onChange={(e) => setNewResult(e.target.value as MatchEntry['result'])}
                className="w-full h-10 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="Booyah">Booyah / Win</option>
                <option value="Loss">Loss</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Match</span>
            </button>
          </form>

          {matches.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-800 rounded-xl bg-[#0B0E14] text-xs sm:text-sm text-slate-400">
              Abhi koi match log nahi hai. Upar apna latest CS/BR match add karein.
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Recent Match History (Max 30)</span>
                <button
                  type="button"
                  onClick={() => persistMatches([])}
                  className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>
              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-[#0B0E14]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Mode</th>
                      <th className="px-4 py-3 font-medium">Result</th>
                      <th className="px-4 py-3 font-medium">Kills</th>
                      <th className="px-4 py-3 font-medium">Headshots</th>
                      <th className="px-4 py-3 font-medium">Damage</th>
                      <th className="px-4 py-3 font-medium">Time</th>
                      <th className="px-4 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {matches.map((m) => {
                      const hsPct = m.kills > 0 ? Math.round((m.headshots / m.kills) * 100) : 0;
                      return (
                        <tr key={m.id} className="hover:bg-[#121722]/70">
                          <td className="px-4 py-3 font-medium text-white">{m.mode}</td>
                          <td
                            className={`px-4 py-3 font-semibold ${
                              m.result === 'Booyah' ? 'text-emerald-400' : 'text-slate-400'
                            }`}
                          >
                            {m.result}
                          </td>
                          <td className="px-4 py-3 font-mono-tabular text-white">{m.kills}</td>
                          <td className="px-4 py-3 font-mono-tabular text-rose-400">
                            {m.headshots} ({hsPct}%)
                          </td>
                          <td className="px-4 py-3 font-mono-tabular text-slate-300">{m.damage}</td>
                          <td className="px-4 py-3 font-mono-tabular text-slate-500">
                            {m.dateLabel}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteMatch(m.id)}
                              aria-label="Delete match"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RANK PUSH GUIDE & EXTRA CALCULATORS */}
      {activeTab === 'rank-calc' && (
        <div className="space-y-6">
          {/* Top Grid: Rank Push Calculator + Tournament Points Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Rank Push Points & Matches Needed */}
            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>Rank Push Points Calculator</span>
                </span>
                <span className="text-xs font-mono-tabular text-emerald-400">
                  +{extraCalcResults.rpDiff} RP Needed
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Current RP</label>
                  <input
                    type="number"
                    value={currentRp}
                    onChange={(e) => setCurrentRp(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Target RP</label>
                  <input
                    type="number"
                    value={targetRp}
                    onChange={(e) => setTargetRp(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Avg +RP/Match</label>
                  <input
                    type="number"
                    min={1}
                    value={avgRpPerMatch}
                    onChange={(e) => setAvgRpPerMatch(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-300">Estimated Matches Needed:</span>
                <span className="text-amber-400 font-bold font-mono-tabular">
                  {extraCalcResults.matchesNeeded} Matches (~{extraCalcResults.estHours} hrs)
                </span>
              </div>
            </div>

            {/* Custom Tournament Points Calculator */}
            <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Tournament Points Calculator</span>
                </span>
                <span className="text-xs font-mono-tabular text-amber-400">
                  Total: {extraCalcResults.totalTourneyPts} Pts
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Placement (#1–12)</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={tourneyPlacement}
                    onChange={(e) =>
                      setTourneyPlacement(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Team Kills</label>
                  <input
                    type="number"
                    min={0}
                    max={48}
                    value={tourneyKills}
                    onChange={(e) => setTourneyKills(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Pts / Kill</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={killPointWeight}
                    onChange={(e) => setKillPointWeight(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex items-center justify-between text-xs font-mono-tabular">
                <span className="text-slate-300 font-sans">
                  Placement ({extraCalcResults.placementPts}) + Kills ({tourneyKills * killPointWeight}):
                </span>
                <span className="text-emerald-400 font-bold">{extraCalcResults.totalTourneyPts} Points</span>
              </div>
            </div>
          </div>

          {/* Second Grid: Squad Damage, DPI/PPI, Gaming Session Time Planner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Squad Damage Calculator */}
            <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-white">Squad Damage Split Calculator</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Total Squad Dmg</label>
                  <input
                    type="number"
                    value={squadDamage}
                    onChange={(e) => setSquadDamage(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Players (1–4)</label>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    value={squadPlayers}
                    onChange={(e) =>
                      setSquadPlayers(Math.max(1, Math.min(4, Number(e.target.value) || 1)))
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                  />
                </div>
              </div>
              <div className="text-xs text-amber-400 font-mono-tabular">
                Avg Damage / Player: {extraCalcResults.perPlayerDmg} DMG
              </div>
            </div>

            {/* DPI / Screen PPI Calculator */}
            <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-white">Screen PPI &amp; Safe DPI Calc</div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <input
                  type="number"
                  aria-label="Width px"
                  value={screenResWidth}
                  onChange={(e) => setScreenResWidth(Math.max(480, Number(e.target.value) || 1080))}
                  className="h-9 px-2 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                />
                <input
                  type="number"
                  aria-label="Height px"
                  value={screenResHeight}
                  onChange={(e) => setScreenResHeight(Math.max(800, Number(e.target.value) || 2400))}
                  className="h-9 px-2 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                />
                <input
                  type="number"
                  step="0.1"
                  aria-label="Screen inches"
                  value={screenInches}
                  onChange={(e) => setScreenInches(Math.max(4, Number(e.target.value) || 6.6))}
                  className="h-9 px-2 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                />
              </div>
              <div className="text-xs text-emerald-400 font-mono-tabular">
                {extraCalcResults.ppi} PPI · Safe Range: {extraCalcResults.suggestedDpi}
              </div>
            </div>

            {/* Gaming Session Time Planner */}
            <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Gaming Session Time Planner</span>
              </div>
              <div className="text-xs">
                <label className="block text-slate-400 mb-1">Daily Play Time (Minutes)</label>
                <input
                  type="number"
                  min={20}
                  max={360}
                  value={sessionMinutes}
                  onChange={(e) => setSessionMinutes(Math.max(20, Number(e.target.value) || 60))}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#121722] border border-slate-700 text-white font-mono-tabular"
                />
              </div>
              <div className="text-xs text-slate-300 font-mono-tabular">
                ~{extraCalcResults.rankedBlocks} Ranked Matches · {extraCalcResults.recommendedBreakMins}m Eye/Heat Break
              </div>
            </div>
          </div>

          {/* Bronze to Heroic/Grandmaster Guide + Daily Rank Push Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="text-sm font-semibold text-white">
                Bronze to Grandmaster Rank Push Roadmap
              </div>
              <div className="space-y-2">
                {RANK_TIERS_GUIDE.map((item) => (
                  <div
                    key={item.tier}
                    className="p-3 rounded-lg bg-[#121722] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-amber-400">{item.tier}</span>
                      <span className="text-slate-500 font-mono-tabular ml-2">({item.rp})</span>
                      <p className="text-slate-300 mt-0.5">{item.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Daily Rank Push Checklist</span>
                <span className="text-xs font-mono-tabular text-emerald-400">
                  {rankChecklistDone.length} / {DAILY_RANK_MISSIONS.length}
                </span>
              </div>
              <div className="space-y-2">
                {DAILY_RANK_MISSIONS.map((mission, idx) => {
                  const done = rankChecklistDone.includes(idx);
                  return (
                    <button
                      key={mission}
                      type="button"
                      onClick={() => toggleRankMission(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                          : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span>{mission}</span>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-400' : 'text-slate-600'}`}
                      />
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
