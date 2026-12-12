import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Cpu,
  Filter,
  Search,
  Sliders,
  Smartphone,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { PHONE_BRANDS, PHONE_DATABASE, PhoneBrand, PhoneSpec } from '../data/phones';
import {
  FinderBudget,
  FinderPriority,
  PRO_SENSITIVITY_LIBRARY,
  ProLibraryPreset,
  evaluatePhoneForFinder,
} from '../data/proPresetsAndFinder';
import {
  FingerSetup,
  FreeFireMode,
  GameId,
  Playstyle,
  SensitivityProfile,
} from '../utils/sensitivityEngine';

interface ProLibraryAndFinderProps {
  selectedPhone: PhoneSpec;
  selectedRam: number;
  selectedStorage: number;
  activeProfile: SensitivityProfile;
  onApplyLibraryPreset: (preset: {
    title: string;
    game: GameId;
    playstyle: Playstyle;
    ffMode: FreeFireMode;
    fingers: FingerSetup;
    values: ProLibraryPreset['values'];
  }) => void;
  onSelectDeviceAndScroll: (phone: PhoneSpec, ram?: number, storage?: number) => void;
  onAutoConfigureSmartSetup: () => void;
  onCopyText: (text: string, label?: string) => void;
}

const STORAGE_CUSTOM_LIBRARY_KEY = 'te_prime_pro_library_custom_v1';

export const ProLibraryAndFinder: React.FC<ProLibraryAndFinderProps> = ({
  selectedPhone,
  selectedRam,
  activeProfile,
  onApplyLibraryPreset,
  onSelectDeviceAndScroll,
  onAutoConfigureSmartSetup,
  onCopyText,
}) => {
  const [activeTab, setActiveTab] = useState<'library' | 'finder'>('library');

  // Pro Sensitivity Library State
  const [gameFilter, setGameFilter] = useState<'all' | GameId>('all');
  const [styleFilter, setStyleFilter] = useState<'all' | Playstyle>('all');
  const [presetTitleInput, setPresetTitleInput] = useState('');
  const [customPresets, setCustomPresets] = useState<ProLibraryPreset[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_LIBRARY_KEY);
      return raw ? (JSON.parse(raw) as ProLibraryPreset[]) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [compareLeftId, setCompareLeftId] = useState<string>(PRO_SENSITIVITY_LIBRARY[0].id);
  const [compareRightId, setCompareRightId] = useState<string>(
    PRO_SENSITIVITY_LIBRARY[1]?.id ?? PRO_SENSITIVITY_LIBRARY[0].id
  );

  // Smart Device Finder State
  const [budgetFilter, setBudgetFilter] = useState<FinderBudget>('all');
  const [minHz, setMinHz] = useState<number>(0);
  const [minRam, setMinRam] = useState<number>(0);
  const [priority, setPriority] = useState<FinderPriority>('headshot');
  const [brandFilter, setBrandFilter] = useState<PhoneBrand>('All');
  const [finderQuery, setFinderQuery] = useState('');

  const allLibraryPresets = useMemo(
    () => [...customPresets, ...PRO_SENSITIVITY_LIBRARY],
    [customPresets]
  );

  const filteredPresets = useMemo(() => {
    return allLibraryPresets.filter((item) => {
      const matchGame = gameFilter === 'all' || item.game === gameFilter;
      const matchStyle = styleFilter === 'all' || item.playstyle === styleFilter;
      return matchGame && matchStyle;
    });
  }, [allLibraryPresets, gameFilter, styleFilter]);

  const handleSaveCurrentToLibrary = (e: React.FormEvent) => {
    e.preventDefault();
    const getVal = (idFragment: string, fallback: number) =>
      activeProfile.metrics.find((m) => m.id.includes(idFragment))?.value ?? fallback;

    const newPreset: ProLibraryPreset = {
      id: `custom-${Date.now()}`,
      title:
        presetTitleInput.trim() ||
        `${selectedPhone.brand} ${selectedPhone.model} (${activeProfile.ffModeLabel})`,
      playerStyleTag: activeProfile.ffModeLabel,
      deviceTierLabel: `${selectedPhone.refreshRate}Hz · ${selectedPhone.tier}`,
      targetBrands: `${selectedPhone.brand} ${selectedPhone.model}`,
      recommendedRam: `${selectedRam} GB`,
      game: activeProfile.game,
      playstyle:
        activeProfile.ffMode === 'sniper'
          ? 'sniper'
          : activeProfile.ffMode === 'br-rank' || activeProfile.ffMode === 'cs-bodyshot'
          ? 'balanced'
          : 'assaulter',
      ffMode: activeProfile.ffMode,
      fingers: '4-finger',
      values: {
        general: getVal('general', getVal('tpp', 180)),
        redDot: getVal('reddot', 170),
        scope2x: getVal('2x', 150),
        scope4x: getVal('4x', 132),
        sniper: getVal('sniper', getVal('awm', 82)),
        freeLook: getVal('freelook', 160),
        fireButton: activeProfile.fireButtonSize ?? '45%',
      },
      notes: `${selectedPhone.chipset} par saved custom preset (${activeProfile.graphicsPreset} · ${activeProfile.fpsTarget}).`,
    };

    const next = [newPreset, ...customPresets].slice(0, 12);
    setCustomPresets(next);
    setPresetTitleInput('');
    try {
      localStorage.setItem(STORAGE_CUSTOM_LIBRARY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleDeleteCustomPreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_LIBRARY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyPreset = (preset: ProLibraryPreset) => {
    const summary = [
      `${preset.title} (${preset.targetBrands})`,
      `General: ${preset.values.general} | Red Dot: ${preset.values.redDot}`,
      `2x: ${preset.values.scope2x} | 4x: ${preset.values.scope4x}`,
      `Sniper: ${preset.values.sniper} | Free Look: ${preset.values.freeLook} | Fire Button: ${preset.values.fireButton}`,
    ].join('\n');
    onCopyText(summary, preset.title);
    setCopiedId(preset.id);
    setTimeout(() => setCopiedId((prev) => (prev === preset.id ? null : prev)), 1800);
  };

  // Smart Device Finder Results
  const finderResults = useMemo(() => {
    const q = finderQuery.trim().toLowerCase();
    return PHONE_DATABASE.map((phone) => evaluatePhoneForFinder(phone))
      .filter((entry) => {
        if (budgetFilter !== 'all' && entry.budgetBand !== budgetFilter) return false;
        if (entry.phone.refreshRate < minHz) return false;
        const maxRam = Math.max(...entry.phone.ramOptions);
        if (maxRam < minRam) return false;
        if (brandFilter !== 'All' && entry.phone.brand !== brandFilter) return false;
        if (priority === 'compact' && entry.phone.screenInches > 6.45) return false;
        if (priority === 'esports' && entry.phone.refreshRate < 120) return false;
        if (
          q &&
          !entry.phone.model.toLowerCase().includes(q) &&
          !entry.phone.brand.toLowerCase().includes(q) &&
          !entry.phone.chipset.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (priority === 'headshot') {
          return b.phone.touchSampling - a.phone.touchSampling || b.gamingScore - a.gamingScore;
        }
        if (priority === 'esports') {
          return b.phone.refreshRate - a.phone.refreshRate || b.gamingScore - a.gamingScore;
        }
        if (priority === 'battery') {
          const aScore = a.phone.refreshRate <= 90 ? a.gamingScore + 8 : a.gamingScore;
          const bScore = b.phone.refreshRate <= 90 ? b.gamingScore + 8 : b.gamingScore;
          return bScore - aScore;
        }
        return a.phone.screenInches - b.phone.screenInches;
      })
      .slice(0, 12);
  }, [budgetFilter, minHz, minRam, brandFilter, priority, finderQuery]);

  return (
    <section
      id="pro-library"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header + Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Pro Sensitivity Library & Smart Device Finder
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Device aur playstyle ke hisaab se pro presets save ya load karein, aur smart finder se best gaming phone dhoondhein.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0E14] border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'library'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Pro Sensitivity Library
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('finder')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'finder'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Smart Device Finder
          </button>
        </div>
      </div>

      {/* TAB 1: PRO SENSITIVITY LIBRARY */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Save Current Setup to Library */}
          <form
            onSubmit={handleSaveCurrentToLibrary}
            className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col md:flex-row md:items-center gap-3"
          >
            <div className="flex-1 space-y-1">
              <div className="text-xs text-amber-400 font-medium flex items-center gap-1.5">
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>
                  Save Preset: {selectedPhone.brand} {selectedPhone.model} ({selectedRam}GB ·{' '}
                  {activeProfile.ffModeLabel})
                </span>
              </div>
              <input
                type="text"
                value={presetTitleInput}
                onChange={(e) => setPresetTitleInput(e.target.value)}
                placeholder="Preset ka naam likhein (jaise: Mera CS Headshot Setup)..."
                className="w-full h-10 px-3.5 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Save to Pro Library
            </button>
          </form>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Games' },
                  { id: 'freefire', label: 'Free Fire MAX' },
                  { id: 'bgmi', label: 'BGMI / PUBG' },
                  { id: 'codm', label: 'COD Mobile' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGameFilter(g.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    gameFilter === g.id
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Styles' },
                  { id: 'assaulter', label: 'Rusher / One-Tap' },
                  { id: 'sniper', label: 'Sniper' },
                  { id: 'balanced', label: 'Balanced / BR' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyleFilter(s.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    styleFilter === s.id
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500 font-semibold'
                      : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPresets.map((preset) => {
              const isCustom = preset.id.startsWith('custom-');
              return (
                <div
                  key={preset.id}
                  className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-amber-400 font-medium">
                          {isCustom ? 'Saved User Preset' : 'Sample Pro Template'} ·{' '}
                          {preset.playerStyleTag} · {preset.deviceTierLabel}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">{preset.title}</h3>
                      </div>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomPreset(preset.id)}
                          aria-label="Delete saved preset"
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="text-xs text-slate-400 font-mono-tabular">
                      {preset.targetBrands} · RAM {preset.recommendedRam}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{preset.notes}</p>

                    {/* Numbers Grid */}
                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono-tabular text-xs">
                      <div className="p-2 rounded-lg bg-[#121722] border border-slate-800">
                        <div className="text-[10px] text-slate-400">General</div>
                        <div className="text-sm font-bold text-amber-400">
                          {preset.values.general}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#121722] border border-slate-800">
                        <div className="text-[10px] text-slate-400">Red Dot</div>
                        <div className="text-sm font-bold text-white">{preset.values.redDot}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#121722] border border-slate-800">
                        <div className="text-[10px] text-slate-400">Sniper</div>
                        <div className="text-sm font-bold text-white">{preset.values.sniper}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() =>
                        onApplyLibraryPreset({
                          title: preset.title,
                          game: preset.game,
                          playstyle: preset.playstyle,
                          ffMode: preset.ffMode,
                          fingers: preset.fingers,
                          values: preset.values,
                        })
                      }
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Apply Setup</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyPreset(preset)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1 whitespace-nowrap"
                    >
                      {copiedId === preset.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === preset.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compare Two Player / Preset Settings Side-by-Side */}
          {(() => {
            const left =
              allLibraryPresets.find((p) => p.id === compareLeftId) ?? allLibraryPresets[0];
            const right =
              allLibraryPresets.find((p) => p.id === compareRightId) ??
              allLibraryPresets[1] ??
              allLibraryPresets[0];

            const rows = [
              { label: 'General', a: left.values.general, b: right.values.general },
              { label: 'Red Dot', a: left.values.redDot, b: right.values.redDot },
              { label: '2x Scope', a: left.values.scope2x, b: right.values.scope2x },
              { label: '4x Scope', a: left.values.scope4x, b: right.values.scope4x },
              { label: 'Sniper Scope', a: left.values.sniper, b: right.values.sniper },
              { label: 'Free Look', a: left.values.freeLook, b: right.values.freeLook },
              { label: 'Fire Button', a: left.values.fireButton, b: right.values.fireButton },
            ];

            return (
              <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Compare Two Settings Side-by-Side
                    </h3>
                    <p className="text-xs text-slate-400">
                      Note: Built-in presets reference sample benchmarks hain; unverified pro claims ke bajay apne device ke hisaab se fine-tune karein.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={left.id}
                    onChange={(e) => setCompareLeftId(e.target.value)}
                    aria-label="Select preset A"
                    className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs"
                  >
                    {allLibraryPresets.map((p) => (
                      <option key={p.id} value={p.id}>
                        A: {p.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={right.id}
                    onChange={(e) => setCompareRightId(e.target.value)}
                    aria-label="Select preset B"
                    className="h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs"
                  >
                    {allLibraryPresets.map((p) => (
                      <option key={p.id} value={p.id}>
                        B: {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto border border-slate-800 rounded-lg bg-[#121722]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Metric</th>
                        <th className="px-4 py-2.5 font-medium text-amber-400">{left.title}</th>
                        <th className="px-4 py-2.5 font-medium text-sky-400">{right.title}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 font-mono-tabular">
                      {rows.map((r) => (
                        <tr key={r.label}>
                          <td className="px-4 py-2 text-slate-300 font-sans">{r.label}</td>
                          <td className="px-4 py-2 text-white font-semibold">{r.a}</td>
                          <td className="px-4 py-2 text-white font-semibold">{r.b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: SMART DEVICE FINDER & SMART GAMING FEATURE */}
      {activeTab === 'finder' && (
        <div className="space-y-6">
          {/* Smart Gaming Feature: Instant Auto-Optimizer */}
          <div className="p-5 rounded-xl bg-[#0B0E14] border border-amber-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Smart Gaming Feature · One-Click Hardware Calibration</span>
              </div>
              <div className="text-base font-bold text-white">
                {selectedPhone.brand} {selectedPhone.model} ({selectedRam} GB) Smart Optimizer
              </div>
              <p className="text-xs text-slate-300">
                Aapke phone ke {selectedPhone.refreshRate}Hz display aur {selectedPhone.touchSampling}Hz touch sensor ke hisaab se best Low-Recoil Headshot mode, 4-Finger ya 3-Finger setup aur graphics auto-select karein.
              </p>
            </div>
            <button
              type="button"
              onClick={onAutoConfigureSmartSetup}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sliders className="w-4 h-4" />
              <span>Smart Auto-Tune Activate Karein</span>
            </button>
          </div>

          {/* Smart Device Finder Filter Bar */}
          <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-amber-400" />
                <span>Smart Device Finder (Apni Requirement Chuno)</span>
              </h3>
              <span className="text-xs font-mono-tabular text-slate-400">
                {finderResults.length} Top Matches
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Budget Range</label>
                <select
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value as FinderBudget)}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value="all">All Budgets</option>
                  <option value="under-12k">Under ₹12,000</option>
                  <option value="12k-25k">₹12,000 – ₹25,000</option>
                  <option value="25k-50k">₹25,000 – ₹50,000</option>
                  <option value="50k-plus">Flagship ₹50,000+</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Min Display Hz</label>
                <select
                  value={minHz}
                  onChange={(e) => setMinHz(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={0}>Any Refresh Rate</option>
                  <option value={90}>90Hz+ Smooth</option>
                  <option value={120}>120Hz+ Competitive</option>
                  <option value={144}>144Hz+ Esports</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Min RAM Capacity</label>
                <select
                  value={minRam}
                  onChange={(e) => setMinRam(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value={0}>Any RAM (2–24 GB)</option>
                  <option value={4}>4 GB+ RAM</option>
                  <option value={8}>8 GB+ RAM</option>
                  <option value={12}>12 GB+ RAM</option>
                  <option value={16}>16 GB+ Monster</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Gaming Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as FinderPriority)}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  <option value="headshot">Fastest Headshot Touch</option>
                  <option value="esports">Max FPS & 120Hz+ Esports</option>
                  <option value="battery">Cool & Battery Efficiency</option>
                  <option value="compact">Compact Hand Grip</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Company / Brand</label>
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value as PhoneBrand)}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                >
                  {PHONE_BRANDS.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand === 'All' ? 'All 46 Companies' : brand}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={finderQuery}
                onChange={(e) => setFinderQuery(e.target.value)}
                placeholder="Model ya chipset keyword filter karein (jaise Snapdragon, Dimensity, iPhone, Neo)..."
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Finder Matched Devices */}
          {finderResults.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-[#0B0E14] border border-dashed border-slate-800 space-y-2 px-4">
              <p className="text-sm text-slate-300">
                Is filter combination ke liye koi exact device nahi mila.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBudgetFilter('all');
                  setMinHz(0);
                  setMinRam(0);
                  setBrandFilter('All');
                  setFinderQuery('');
                }}
                className="min-h-[38px] px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
              >
                Filters Reset Karein
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {finderResults.map((entry) => (
                <div
                  key={entry.phone.id}
                  className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-amber-400 font-medium">
                          {entry.budgetLabel} · {entry.phone.brand}
                        </div>
                        <div className="text-base font-bold text-white">{entry.phone.model}</div>
                      </div>
                      <span className="text-xs font-mono-tabular text-emerald-400 font-semibold shrink-0">
                        {entry.gamingScore}/100 Fit
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{entry.highlight}</span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono-tabular">
                      RAM: {entry.phone.ramOptions.join('/')}GB · {entry.phone.screenInches}&quot; ·{' '}
                      {entry.phone.touchSampling}Hz Touch
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectDeviceAndScroll(entry.phone)}
                    className="min-h-[38px] w-full px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Load &amp; Generate Sensitivity</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
