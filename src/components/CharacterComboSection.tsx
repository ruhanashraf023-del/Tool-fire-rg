import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  GitCompare,
  Heart,
  PawPrint,
  Search,
  Shield,
  Sliders,
  Users,
  Zap,
} from 'lucide-react';
import {
  CharacterRole,
  CharacterSkillType,
  FF_CHARACTERS,
  FF_CHARACTER_COMBOS,
  FF_PETS,
  FFComboPreset,
} from '../data/ffCharacters';

interface CharacterComboSectionProps {
  onApplyRusherSensitivity: (combo: FFComboPreset) => void;
  onCopyText: (text: string, label?: string) => void;
}

type CharacterModuleTab = 'combos' | 'synergy' | 'compare' | 'pets';

const COMBO_FILTERS: Array<'All' | FFComboPreset['roleTag']> = [
  'All',
  'Best Rusher',
  'CS Rank Rush',
  '1v4 Clutch',
  'One-Tap Headshot',
  'Sniper Support',
];

const ROLE_FILTERS: Array<'All' | CharacterRole> = [
  'All',
  'Rusher',
  'Healer',
  'Sniper',
  'Support',
  'Defense',
];

const TYPE_FILTERS: Array<'All' | CharacterSkillType> = ['All', 'Active', 'Passive'];

export const CharacterComboSection: React.FC<CharacterComboSectionProps> = ({
  onApplyRusherSensitivity,
  onCopyText,
}) => {
  const [subTab, setSubTab] = useState<CharacterModuleTab>('combos');
  const [comboRoleFilter, setComboRoleFilter] = useState<'All' | FFComboPreset['roleTag']>('All');
  const [selectedComboId, setSelectedComboId] = useState<string>(FF_CHARACTER_COMBOS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | CharacterRole>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | CharacterSkillType>('All');
  const [copiedComboId, setCopiedComboId] = useState<string | null>(null);

  // Skill Synergy Calculator State (1 Active + 3 Passive)
  const activePool = useMemo(() => FF_CHARACTERS.filter((c) => c.type === 'Active'), []);
  const passivePool = useMemo(() => FF_CHARACTERS.filter((c) => c.type === 'Passive'), []);
  const [builderActiveId, setBuilderActiveId] = useState<string>(activePool[0]?.id ?? 'tatsuya');
  const [builderPassiveIds, setBuilderPassiveIds] = useState<[string, string, string]>([
    passivePool[0]?.id ?? 'kelly',
    passivePool[1]?.id ?? 'hayato',
    passivePool[2]?.id ?? 'luna',
  ]);

  // Compare Two Characters State
  const [compareCharAId, setCompareCharAId] = useState<string>(FF_CHARACTERS[0].id);
  const [compareCharBId, setCompareCharBId] = useState<string>(FF_CHARACTERS[1].id);

  // Pets Filter State
  const [petModeFilter, setPetModeFilter] = useState<string>('All');

  const visibleCombos = useMemo(() => {
    if (comboRoleFilter === 'All') return FF_CHARACTER_COMBOS;
    return FF_CHARACTER_COMBOS.filter((c) => c.roleTag === comboRoleFilter);
  }, [comboRoleFilter]);

  const activeCombo = useMemo(
    () => visibleCombos.find((c) => c.id === selectedComboId) ?? visibleCombos[0] ?? FF_CHARACTER_COMBOS[0],
    [selectedComboId, visibleCombos]
  );

  const filteredCharacters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FF_CHARACTERS.filter((char) => {
      const matchesRole = roleFilter === 'All' || char.role === roleFilter;
      const matchesType = typeFilter === 'All' || char.type === typeFilter;
      const matchesQuery =
        !q ||
        char.name.toLowerCase().includes(q) ||
        char.skillName.toLowerCase().includes(q) ||
        char.description.toLowerCase().includes(q) ||
        char.bestWith.some((partner) => partner.toLowerCase().includes(q));
      return matchesRole && matchesType && matchesQuery;
    });
  }, [searchQuery, roleFilter, typeFilter]);

  const synergyAnalysis = useMemo(() => {
    const chosenActive = activePool.find((c) => c.id === builderActiveId) ?? activePool[0];
    const chosenPassives = builderPassiveIds.map(
      (pid) => passivePool.find((c) => c.id === pid) ?? passivePool[0]
    );
    const team = [chosenActive, ...chosenPassives];

    let rushScore = 35;
    let survivalScore = 35;
    let glooCoverScore = 30;
    let healEpScore = 25;

    team.forEach((member) => {
      if (!member) return;
      if (member.role === 'Rusher') rushScore += 18;
      if (member.role === 'Healer') {
        healEpScore += 22;
        survivalScore += 15;
      }
      if (member.role === 'Defense') {
        glooCoverScore += 24;
        survivalScore += 16;
      }
      if (member.role === 'Support') {
        glooCoverScore += 15;
        rushScore += 10;
      }
      if (member.role === 'Sniper') {
        rushScore += 8;
        survivalScore += 10;
      }
    });

    // Bonus synergy links
    const names = team.map((t) => t?.name ?? '');
    if (names.includes('Orion') && names.includes('Miguel')) {
      healEpScore += 22;
      survivalScore += 15;
    }
    if (names.includes('Dimitri') && names.includes('Sonia')) {
      survivalScore += 20;
    }
    if (names.includes('Tatsuya') && names.includes('Kelly')) {
      rushScore += 15;
    }

    const clamp = (n: number) => Math.min(99, n);
    const recommendedPet =
      names.includes('Orion') || names.includes('K (Captain Booyah)')
        ? 'Ottero / Agent Hop (EP Battery)'
        : names.includes('Nairi') || names.includes('Skyler')
        ? 'Mr. Waggor (Extra Gloo Walls)'
        : names.includes('Homer') || names.includes('Moco')
        ? 'Dreki (Medkit Radar)'
        : 'Falco (BR) / Rockie (CS Cooldown)';

    const duplicatesCount = 3 - new Set(builderPassiveIds).size;

    return {
      chosenActive,
      chosenPassives,
      rushScore: clamp(rushScore),
      survivalScore: clamp(survivalScore),
      glooCoverScore: clamp(glooCoverScore),
      healEpScore: clamp(healEpScore),
      recommendedPet,
      hasDuplicates: duplicatesCount > 0,
    };
  }, [activePool, passivePool, builderActiveId, builderPassiveIds]);

  const compareCharA = useMemo(
    () => FF_CHARACTERS.find((c) => c.id === compareCharAId) ?? FF_CHARACTERS[0],
    [compareCharAId]
  );
  const compareCharB = useMemo(
    () => FF_CHARACTERS.find((c) => c.id === compareCharBId) ?? FF_CHARACTERS[1],
    [compareCharBId]
  );

  const filteredPets = useMemo(() => {
    if (petModeFilter === 'All') return FF_PETS;
    return FF_PETS.filter((p) => p.bestMode === petModeFilter);
  }, [petModeFilter]);

  const handleCopyCombo = (combo: FFComboPreset) => {
    const text = [
      `TE Prime Gaming — ${combo.title}`,
      `Active: ${combo.activeCharacter}`,
      `Passive: ${combo.passiveCharacters.join(' + ')}`,
      `Pet: ${combo.pet} | Loadout: ${combo.loadout}`,
      `Rusher Sensitivity: General ${combo.rusherSensitivity.general} | Red Dot ${combo.rusherSensitivity.redDot} | 2x ${combo.rusherSensitivity.scope2x} | 4x ${combo.rusherSensitivity.scope4x} | Sniper ${combo.rusherSensitivity.sniper} | Fire Button ${combo.rusherSensitivity.fireButton}`,
    ].join('\n');
    onCopyText(text, 'Character Combo');
    setCopiedComboId(combo.id);
    setTimeout(() => setCopiedComboId((curr) => (curr === combo.id ? null : curr)), 1800);
  };

  return (
    <section
      id="ff-characters"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-7"
    >
      {/* Section Header + Sub-tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Free Fire Characters, Synergy Builder &amp; Pet Guide
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Pro character combos, custom skill synergy calculator, side-by-side compare aur best pet pairings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'combos', label: 'Combos & Roster', icon: Flame },
              { id: 'synergy', label: 'Skill Synergy Calc', icon: Sliders },
              { id: 'compare', label: 'Compare Characters', icon: GitCompare },
              { id: 'pets', label: 'Pet Guide', icon: PawPrint },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  subTab === t.id
                    ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                    : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: PRO COMBOS & FULL CHARACTER DIRECTORY */}
      {subTab === 'combos' && (
        <div className="space-y-8">
          {/* Combo Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {COMBO_FILTERS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setComboRoleFilter(tag)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  comboRoleFilter === tag
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Combo Picker List */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-sm font-medium text-slate-200 mb-1">
                Best Character Combos Chuno ({visibleCombos.length})
              </div>
              {visibleCombos.map((combo) => {
                const isSelected = combo.id === activeCombo.id;
                return (
                  <button
                    key={combo.id}
                    type="button"
                    onClick={() => setSelectedComboId(combo.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-amber-500/12 border-amber-500 text-white'
                        : 'bg-[#0B0E14] border-slate-800 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-amber-400">{combo.roleTag}</span>
                      <span className="text-xs text-slate-400 font-mono-tabular">
                        Gen {combo.rusherSensitivity.general}
                      </span>
                    </div>
                    <div className="text-base font-semibold text-white mt-0.5">{combo.title}</div>
                    <div className="text-xs text-slate-400 mt-1 truncate">
                      {combo.activeCharacter} + {combo.passiveCharacters.join(' + ')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Detailed Synergy & Rusher Sensitivity Card */}
            <div className="lg:col-span-7 bg-[#0B0E14] border border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <div className="text-xs font-medium text-amber-400">{activeCombo.roleTag}</div>
                    <h3 className="text-xl font-semibold text-white mt-0.5">{activeCombo.title}</h3>
                  </div>
                  <div className="text-xs text-slate-400 font-mono-tabular">
                    Pet: {activeCombo.pet}
                  </div>
                </div>

                {/* 4-Slot Character Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40">
                    <div className="text-[11px] font-medium text-amber-400">Active Slot</div>
                    <div className="text-base font-bold text-white mt-1">
                      {activeCombo.activeCharacter}
                    </div>
                  </div>
                  {activeCombo.passiveCharacters.map((charName, index) => (
                    <div
                      key={charName}
                      className="p-3.5 rounded-xl bg-[#121722] border border-slate-800"
                    >
                      <div className="text-[11px] text-slate-400">Passive {index + 1}</div>
                      <div className="text-base font-semibold text-white mt-1">{charName}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ye Combo Kyun Best Hai (Character Synergy)</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{activeCombo.whyItWorks}</p>
                  <div className="text-xs text-slate-400 pt-1 font-mono-tabular">
                    Loadout: {activeCombo.loadout}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-400">
                    Is Combo Ke Liye Best Sensitivity
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 border border-slate-800 rounded-xl bg-[#121722] divide-x divide-y sm:divide-y-0 divide-slate-800">
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">General</div>
                      <div className="text-base font-bold text-amber-400 font-mono-tabular mt-0.5">
                        {activeCombo.rusherSensitivity.general}
                      </div>
                    </div>
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">Red Dot</div>
                      <div className="text-base font-bold text-white font-mono-tabular mt-0.5">
                        {activeCombo.rusherSensitivity.redDot}
                      </div>
                    </div>
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">2x Scope</div>
                      <div className="text-base font-bold text-white font-mono-tabular mt-0.5">
                        {activeCombo.rusherSensitivity.scope2x}
                      </div>
                    </div>
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">4x Scope</div>
                      <div className="text-base font-bold text-white font-mono-tabular mt-0.5">
                        {activeCombo.rusherSensitivity.scope4x}
                      </div>
                    </div>
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">Sniper</div>
                      <div className="text-base font-bold text-white font-mono-tabular mt-0.5">
                        {activeCombo.rusherSensitivity.sniper}
                      </div>
                    </div>
                    <div className="p-3 text-center">
                      <div className="text-[11px] text-slate-400">Fire Size</div>
                      <div className="text-xs font-semibold text-amber-300 font-mono-tabular mt-1 truncate">
                        {activeCombo.rusherSensitivity.fireButton.split(' ')[0]}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => handleCopyCombo(activeCombo)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  {copiedComboId === activeCombo.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Combo Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Combo</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onApplyRusherSensitivity(activeCombo)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" />
                  <span>Sensitivity Toolbox Me Load Karo</span>
                </button>
              </div>
            </div>
          </div>

          {/* All Free Fire Characters Directory */}
          <div className="space-y-4 pt-4 border-t border-slate-800/80">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-white">
                  Sabhi Free Fire Characters Aur Unke Best Partners
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Kisi bhi character ko search karo aur dekho woh kaun se role aur kiske sath best jamega.
                </p>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Character ya skill search karo..."
                  className="w-full h-10 pl-10 pr-3 rounded-lg bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {ROLE_FILTERS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      roleFilter === role
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {TYPE_FILTERS.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      typeFilter === type
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500'
                        : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {type === 'All' ? 'All Skills' : `${type} Skill`}
                  </button>
                ))}
              </div>
            </div>

            {filteredCharacters.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-[#0B0E14] border border-slate-800 text-sm text-slate-400">
                Is filter ya search ke liye koi character nahi mila.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCharacters.map((char) => (
                  <div
                    key={char.id}
                    className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-base font-semibold text-white">{char.name}</div>
                          <div className="text-xs text-amber-400">{char.skillName}</div>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-tabular shrink-0 flex items-center gap-1">
                          <Shield className="w-3 h-3 text-slate-500" />
                          <span>{char.type} · {char.role}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">{char.description}</p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-800/80 text-xs">
                      <span className="text-slate-500">Best Paired With: </span>
                      <span className="text-slate-200 font-medium">{char.bestWith.join(', ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CHARACTER SKILL SYNERGY CALCULATOR */}
      {subTab === 'synergy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
            <div className="text-sm font-semibold text-white">Apna Custom 4-Skill Combo Chuno</div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-amber-400 mb-1">Active Character Slot</label>
                <select
                  value={builderActiveId}
                  onChange={(e) => setBuilderActiveId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {activePool.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.skillName} · {c.role})
                    </option>
                  ))}
                </select>
              </div>

              {([0, 1, 2] as const).map((slotIdx) => (
                <div key={slotIdx}>
                  <label className="block text-xs text-slate-400 mb-1">
                    Passive Slot {slotIdx + 1}
                  </label>
                  <select
                    value={builderPassiveIds[slotIdx]}
                    onChange={(e) => {
                      const next: [string, string, string] = [...builderPassiveIds] as [
                        string,
                        string,
                        string
                      ];
                      next[slotIdx] = e.target.value;
                      setBuilderPassiveIds(next);
                    }}
                    className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {passivePool.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.skillName} · {c.role})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {synergyAnalysis.hasDuplicates && (
              <p className="text-xs text-rose-400">
                Note: Free Fire me 3 alag Passive skills select karein — duplicate skill equip nahi hoti.
              </p>
            )}
          </div>

          <div className="lg:col-span-7 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs text-amber-400 font-medium">Custom Synergy Report</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {synergyAnalysis.chosenActive?.name} +{' '}
                  {synergyAnalysis.chosenPassives.map((p) => p?.name).join(' + ')}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    `Custom Combo: ${synergyAnalysis.chosenActive?.name} + ${synergyAnalysis.chosenPassives
                      .map((p) => p?.name)
                      .join(' + ')} | Pet: ${synergyAnalysis.recommendedPet}`,
                    'Custom Skill Synergy'
                  )
                }
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-xs text-slate-200 border border-slate-700 flex items-center gap-1.5 self-start"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Combo</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {(
                [
                  { label: 'Rush & Entry Speed', val: synergyAnalysis.rushScore, color: 'bg-amber-400' },
                  { label: 'Clutch Survival & HP', val: synergyAnalysis.survivalScore, color: 'bg-emerald-400' },
                  { label: 'Gloo & Cover Support', val: synergyAnalysis.glooCoverScore, color: 'bg-sky-400' },
                  { label: 'Heal / EP Sustain', val: synergyAnalysis.healEpScore, color: 'bg-rose-400' },
                ] as const
              ).map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between font-mono-tabular">
                    <span className="text-slate-300 font-sans">{bar.label}</span>
                    <span className="text-white font-semibold">{bar.val} / 100</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${bar.color}`} style={{ width: `${bar.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
              <Heart className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Best Recommended Pet:{' '}
                <strong className="text-white">{synergyAnalysis.recommendedPet}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: COMPARE TWO CHARACTERS */}
      {subTab === 'compare' && (
        <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm font-semibold text-white">Compare Any Two Characters</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                aria-label="Character A"
                value={compareCharAId}
                onChange={(e) => setCompareCharAId(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {FF_CHARACTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
              <select
                aria-label="Character B"
                value={compareCharBId}
                onChange={(e) => setCompareCharBId(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#121722] border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {FF_CHARACTERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[compareCharA, compareCharB].map((char, idx) => (
              <div
                key={char.id}
                className={`p-4 rounded-xl bg-[#121722] border space-y-2.5 ${
                  idx === 0 ? 'border-amber-500/40' : 'border-emerald-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-white">{char.name}</div>
                  <span className="text-xs font-mono-tabular text-amber-400">
                    {char.type} · {char.role}
                  </span>
                </div>
                <div className="text-xs font-semibold text-emerald-300">
                  Skill: {char.skillName}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{char.description}</p>
                <div className="pt-2 border-t border-slate-800 text-xs text-slate-400">
                  Best Partners: <span className="text-white">{char.bestWith.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: PET GUIDE & ABILITIES */}
      {subTab === 'pets' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'BR Rank', 'CS Rank', 'Custom / Rush', 'All Modes'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPetModeFilter(m)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  petModeFilter === m
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPets.map((pet) => (
              <div
                key={pet.id}
                className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-white">{pet.name}</div>
                      <div className="text-xs text-amber-400">{pet.skillName}</div>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-400">
                      {pet.bestMode}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{pet.ability}</p>
                </div>
                <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  Best With: <span className="text-white">{pet.bestCharacters.join(', ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
