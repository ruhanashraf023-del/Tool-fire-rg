import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  GitCompare,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Swords,
  Timer,
} from 'lucide-react';
import {
  CURATED_TIPS,
  FF_WEAPONS,
  FFWeapon,
  GLOO_WALL_TECHNIQUES,
  TipCategory,
  WEAPON_COMBOS,
  WeaponCategory,
} from '../data/weaponsAndTips';

interface WeaponsAndGlooSectionProps {
  onCopyText: (text: string, label?: string) => void;
}

type ModuleSubTab = 'weapons' | 'gloo' | 'tips';

const WEAPON_CATEGORIES: Array<'All' | WeaponCategory> = [
  'All',
  'AR',
  'SMG',
  'Shotgun',
  'Sniper',
  'Pistol',
];

const TIP_CATEGORIES: Array<'All' | TipCategory> = [
  'All',
  'Headshot',
  'Movement',
  'Rush & Clutch',
  'Survival & Zone',
  'Sniper',
  'Gloo Wall',
  'Solo vs Squad',
  'Rank Push',
  'Mistake Fix',
];

const GLOO_7DAY_CHALLENGES = [
  'Day 1: 50 Instant Sit-Up Gloo placements in Training Ground',
  'Day 2: 30 Fire -> Crouch -> Gloo combos under 600ms',
  'Day 3: 20 Double V-Shape Gloo blocks during CS Custom',
  'Day 4: 15 Jump + Gloo edge peek peeks with M1887',
  'Day 5: 10 360° Gloo panic covers without standing up',
  'Day 6: 25 One-Tap + Instant Gloo exits in Lone Wolf',
  'Day 7: Full CS Rank match with zero open-ground knocks',
];

const STORAGE_GLOO_BEST_KEY = 'te_prime_gloo_best_ms_v1';
const STORAGE_GLOO_7DAY_KEY = 'te_prime_gloo_7day_v1';
export const STORAGE_BOOKMARKS_KEY = 'te_prime_bookmarks_v1';

export interface SavedBookmarkItem {
  id: string;
  title: string;
  category: string;
  body: string;
  savedAt: string;
}

export const WeaponsAndGlooSection: React.FC<WeaponsAndGlooSectionProps> = ({
  onCopyText,
}) => {
  const [subTab, setSubTab] = useState<ModuleSubTab>('weapons');

  // Weapons state
  const [weaponCategory, setWeaponCategory] = useState<'All' | WeaponCategory>('All');
  const [weaponQuery, setWeaponQuery] = useState('');
  const [compareIdA, setCompareIdA] = useState<string>(FF_WEAPONS[0].id);
  const [compareIdB, setCompareIdB] = useState<string>(FF_WEAPONS[4].id);

  // Gloo Wall Speed Practice Pad state
  const [glooStep, setGlooStep] = useState<0 | 1 | 2 | 3>(0);
  const [lastGlooTimeMs, setLastGlooTimeMs] = useState<number | null>(null);
  const [bestGlooTimeMs, setBestGlooTimeMs] = useState<number | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GLOO_BEST_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  });
  const glooStartRef = useRef<number>(0);

  const [glooDaysDone, setGlooDaysDone] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_GLOO_7DAY_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  // Tips Library state
  const [tipCategory, setTipCategory] = useState<'All' | TipCategory>('All');
  const [tipQuery, setTipQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<SavedBookmarkItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as SavedBookmarkItem[]) : [];
    } catch {
      return [];
    }
  });
  const [copiedTipId, setCopiedTipId] = useState<string | null>(null);

  const filteredWeapons = useMemo(() => {
    const q = weaponQuery.trim().toLowerCase();
    return FF_WEAPONS.filter((w) => {
      const matchesCat = weaponCategory === 'All' || w.category === weaponCategory;
      const matchesQ =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.headshotNote.toLowerCase().includes(q) ||
        w.effectiveRange.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [weaponCategory, weaponQuery]);

  const compareA: FFWeapon = useMemo(
    () => FF_WEAPONS.find((w) => w.id === compareIdA) ?? FF_WEAPONS[0],
    [compareIdA]
  );
  const compareB: FFWeapon = useMemo(
    () => FF_WEAPONS.find((w) => w.id === compareIdB) ?? FF_WEAPONS[4],
    [compareIdB]
  );

  const filteredTips = useMemo(() => {
    const q = tipQuery.trim().toLowerCase();
    return CURATED_TIPS.filter((tip) => {
      const matchesCat = tipCategory === 'All' || tip.category === tipCategory;
      const matchesQ =
        !q ||
        tip.title.toLowerCase().includes(q) ||
        tip.body.toLowerCase().includes(q) ||
        tip.proAction.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [tipCategory, tipQuery]);

  const handleGlooPadTap = (buttonStep: 1 | 2 | 3) => {
    if (buttonStep === 1) {
      glooStartRef.current = performance.now();
      setGlooStep(1);
      return;
    }
    if (buttonStep === 2 && glooStep === 1) {
      setGlooStep(2);
      return;
    }
    if (buttonStep === 3 && glooStep === 2) {
      const elapsed = Math.round(performance.now() - glooStartRef.current);
      setGlooStep(3);
      setLastGlooTimeMs(elapsed);
      if (bestGlooTimeMs === null || elapsed < bestGlooTimeMs) {
        setBestGlooTimeMs(elapsed);
        try {
          localStorage.setItem(STORAGE_GLOO_BEST_KEY, String(elapsed));
        } catch {
          // Ignore storage error
        }
      }
    }
  };

  const resetGlooPad = () => {
    setGlooStep(0);
    setLastGlooTimeMs(null);
  };

  const toggleGlooDay = (idx: number) => {
    const next = glooDaysDone.includes(idx)
      ? glooDaysDone.filter((d) => d !== idx)
      : [...glooDaysDone, idx];
    setGlooDaysDone(next);
    try {
      localStorage.setItem(STORAGE_GLOO_7DAY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const toggleBookmarkTip = (tip: typeof CURATED_TIPS[number]) => {
    const exists = bookmarks.some((b) => b.id === tip.id);
    const next: SavedBookmarkItem[] = exists
      ? bookmarks.filter((b) => b.id !== tip.id)
      : [
          {
            id: tip.id,
            title: tip.title,
            category: tip.category,
            body: tip.body,
            savedAt: new Date().toLocaleDateString(),
          },
          ...bookmarks,
        ];
    setBookmarks(next);
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const glooRating =
    lastGlooTimeMs === null
      ? 'Tap 1. Fire -> 2. Crouch -> 3. Gloo Wall as fast as possible!'
      : lastGlooTimeMs <= 450
      ? `Esports Speed (${lastGlooTimeMs}ms) — Insane Sit-Up Reflex!`
      : lastGlooTimeMs <= 720
      ? `Pro Speed (${lastGlooTimeMs}ms) — Clean Tournament Cover!`
      : `${lastGlooTimeMs}ms — Practice left-thumb Gloo timing for under 600ms.`;

  return (
    <section className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-7">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Swords className="w-6 h-6 text-amber-400" />
            <span>Weapons Guide, Gloo Wall Master &amp; Pro Tips</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Gun stats compare karein, Sit-Up Gloo speed practice karein aur offline tips bookmark karein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'weapons', label: 'Weapons & Combos', icon: Swords },
              { id: 'gloo', label: 'Gloo Wall Master', icon: Shield },
              { id: 'tips', label: 'Tips & Tricks', icon: Sparkles },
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

      {/* SUB-TAB 1: WEAPONS & COMBOS */}
      {subTab === 'weapons' && (
        <div className="space-y-8">
          {/* Best Gun Combos */}
          <div className="space-y-3">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Best Gun Combos (BR, CS &amp; Rush)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WEAPON_COMBOS.map((combo) => (
                <div
                  key={combo.id}
                  className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-amber-400">{combo.modeTag}</div>
                    <div className="text-base font-bold text-white">{combo.title}</div>
                    <div className="text-xs text-slate-200 font-mono-tabular">
                      {combo.primaryWeapon} + {combo.secondaryWeapon}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Sidearm: {combo.pistolSidearm} · {combo.idealDistance}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pt-1">{combo.whyItWorks}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onCopyText(
                        `${combo.title}: ${combo.primaryWeapon} + ${combo.secondaryWeapon} (${combo.pistolSidearm})`,
                        'Gun Combo'
                      )
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Loadout</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Compare Two Weapons */}
          <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-amber-400" />
                <span>Compare Two Weapons Side-by-Side</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  aria-label="Weapon A"
                  value={compareIdA}
                  onChange={(e) => setCompareIdA(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {FF_WEAPONS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.category})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Weapon B"
                  value={compareIdB}
                  onChange={(e) => setCompareIdB(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {FF_WEAPONS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-[#121722]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Stat</th>
                    <th className="px-4 py-2.5 font-semibold text-amber-400">{compareA.name}</th>
                    <th className="px-4 py-2.5 font-semibold text-emerald-400">{compareB.name}</th>
                    <th className="px-4 py-2.5 font-medium">Winner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono-tabular">
                  {(
                    [
                      { label: 'Damage', key: 'damage' },
                      { label: 'Range', key: 'range' },
                      { label: 'Rate of Fire', key: 'fireRate' },
                      { label: 'Armor Penetration', key: 'armorPenetration' },
                      { label: 'Recoil Control', key: 'recoilControl' },
                      { label: 'Reload Speed', key: 'reloadSpeed' },
                      { label: 'Magazine Size', key: 'magazine' },
                    ] as const
                  ).map((row) => {
                    const valA = compareA[row.key];
                    const valB = compareB[row.key];
                    const winner =
                      valA === valB ? 'Tie' : valA > valB ? compareA.name : compareB.name;
                    return (
                      <tr key={row.key}>
                        <td className="px-4 py-2 text-slate-300 font-sans">{row.label}</td>
                        <td className="px-4 py-2 text-white">{valA}</td>
                        <td className="px-4 py-2 text-white">{valB}</td>
                        <td className="px-4 py-2 text-amber-300 font-sans font-medium">{winner}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Search & Category Filter */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {WEAPON_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWeaponCategory(cat)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      weaponCategory === cat
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={weaponQuery}
                  onChange={(e) => setWeaponQuery(e.target.value)}
                  placeholder="Gun search karo (UMP, M1887, AWM)..."
                  className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredWeapons.map((weapon) => (
                <div
                  key={weapon.id}
                  className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-base font-bold text-white">{weapon.name}</div>
                        <div className="text-xs text-amber-400">
                          {weapon.category} · {weapon.effectiveRange}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-slate-400">
                        Mag {weapon.magazine}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-[11px] font-mono-tabular">
                      <div>
                        <div className="flex justify-between text-slate-300 mb-0.5">
                          <span>Damage</span>
                          <span>{weapon.damage}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-rose-500" style={{ width: `${weapon.damage}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-300 mb-0.5">
                          <span>Fire Rate</span>
                          <span>{weapon.fireRate}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-amber-400" style={{ width: `${weapon.fireRate}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-300 mb-0.5">
                          <span>Armor Penetration</span>
                          <span>{weapon.armorPenetration}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-emerald-400" style={{ width: `${weapon.armorPenetration}%` }} />
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{weapon.headshotNote}</p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400">
                    Attachments: <span className="text-slate-200">{weapon.bestAttachments.join(' · ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: GLOO WALL MASTER */}
      {subTab === 'gloo' && (
        <div className="space-y-7">
          {/* Interactive Gloo Wall Speed Practice Pad */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-amber-500/40 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <Timer className="w-4 h-4 text-amber-400" />
                  <span>Gloo Wall Speed Practice Pad</span>
                </div>
                <span className="text-xs font-mono-tabular text-amber-400">
                  Best: {bestGlooTimeMs !== null ? `${bestGlooTimeMs}ms` : '--'}
                </span>
              </div>

              <p className="text-xs text-slate-400">
                Real Sit-Up Gloo sequence practice karo: tezi se 1 → 2 → 3 buttons dabao!
              </p>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleGlooPadTap(1)}
                  className={`min-h-[72px] p-3 rounded-xl border text-center transition-all active:scale-95 ${
                    glooStep >= 1
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                      : 'bg-[#121722] border-amber-500/70 text-white hover:border-amber-400'
                  }`}
                >
                  <div className="text-[11px] text-amber-400 font-mono-tabular">STEP 1</div>
                  <div className="text-sm font-bold mt-0.5">Fire + Drag</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleGlooPadTap(2)}
                  disabled={glooStep !== 1}
                  className={`min-h-[72px] p-3 rounded-xl border text-center transition-all active:scale-95 ${
                    glooStep >= 2
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                      : glooStep === 1
                      ? 'bg-[#121722] border-amber-500 text-white'
                      : 'bg-[#121722] border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="text-[11px] text-amber-400 font-mono-tabular">STEP 2</div>
                  <div className="text-sm font-bold mt-0.5">Crouch</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleGlooPadTap(3)}
                  disabled={glooStep !== 2}
                  className={`min-h-[72px] p-3 rounded-xl border text-center transition-all active:scale-95 ${
                    glooStep === 3
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                      : glooStep === 2
                      ? 'bg-[#121722] border-amber-500 text-white'
                      : 'bg-[#121722] border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="text-[11px] text-amber-400 font-mono-tabular">STEP 3</div>
                  <div className="text-sm font-bold mt-0.5">Place Gloo</div>
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <div className="text-xs text-slate-200 font-medium">{glooRating}</div>
                <button
                  type="button"
                  onClick={resetGlooPad}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-300 text-xs font-medium flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>

            {/* 7-Day Gloo Challenge Tracker */}
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">7-Day Gloo Wall Mastery Plan</span>
                <span className="text-xs font-mono-tabular text-emerald-400">
                  {glooDaysDone.length} / {GLOO_7DAY_CHALLENGES.length} Done
                </span>
              </div>
              <div className="space-y-2">
                {GLOO_7DAY_CHALLENGES.map((item, idx) => {
                  const done = glooDaysDone.includes(idx);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleGlooDay(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                          : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span>{item}</span>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${done ? 'text-emerald-400' : 'text-slate-600'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Gloo Wall Techniques Guide Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GLOO_WALL_TECHNIQUES.map((tech) => (
              <div
                key={tech.id}
                className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{tech.title}</h3>
                  <span className="text-xs font-mono-tabular text-amber-400">{tech.difficulty}</span>
                </div>
                <div className="text-xs text-emerald-300 font-mono-tabular">
                  {tech.sequence.join(' -> ')}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="text-slate-400 font-semibold">Sensitivity Tip: </span>
                  {tech.sensitivityTip}
                </p>
                <p className="text-xs text-rose-300/90 leading-relaxed">
                  <span className="font-semibold">Mistake Avoid Karein: </span>
                  {tech.keyMistakeToAvoid}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CURATED OFFLINE TIPS & TRICKS */}
      {subTab === 'tips' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={tipQuery}
                onChange={(e) => setTipQuery(e.target.value)}
                placeholder="Tips search karo (Headshot, Gloo, Rank)..."
                className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="text-xs text-slate-400 font-mono-tabular">
              {bookmarks.length} Bookmarked Tips
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TIP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTipCategory(cat)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  tipCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTips.map((tip) => {
              const isBookmarked = bookmarks.some((b) => b.id === tip.id);
              return (
                <div
                  key={tip.id}
                  className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-400">{tip.category}</span>
                      <button
                        type="button"
                        onClick={() => toggleBookmarkTip(tip)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1 transition-colors ${
                          isBookmarked
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-[#121722] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-white">{tip.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{tip.body}</p>
                    <p className="text-xs text-emerald-400/90">Action: {tip.proAction}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onCopyText(`${tip.title}\n${tip.body}\nPro Action: ${tip.proAction}`, 'Tip');
                        setCopiedTipId(tip.id);
                        setTimeout(() => setCopiedTipId(null), 1600);
                      }}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
                    >
                      {copiedTipId === tip.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Tip</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
