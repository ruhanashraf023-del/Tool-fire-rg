import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  FileText,
  Heart,
  Image as ImageIcon,
  Shield,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  NICKNAME_FRAMES,
  NICKNAME_STYLES,
  buildFormattedNickname,
} from '../utils/nicknameGenerator';
import {
  AVATAR_IDEA_CONCEPTS,
  BIO_TEMPLATES,
  CLAN_TAGS_AND_SYMBOLS,
  EmblemShape,
  OrgNameType,
  SPECIAL_UNICODE_GROUPS,
  STUDIO_PALETTES,
  downloadEsportsAvatarPng,
  downloadProfileBannerPng,
  generateOrgNames,
} from '../utils/customizationData';

interface NicknameStudioProps {
  onCopyText: (text: string, label?: string) => void;
  deviceLabel?: string;
}

type StudioTab = 'name' | 'clan-bio' | 'logo-banner';

const STORAGE_KEY_NICKNAMES = 'te_prime_saved_nicknames';

const EmblemSvg: React.FC<{
  emblem: EmblemShape;
  primary: string;
  accent: string;
  className?: string;
}> = ({ emblem, primary, accent, className = 'w-16 h-16' }) => {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle
        cx="60"
        cy="60"
        r="52"
        fill="none"
        stroke={primary}
        strokeOpacity="0.35"
        strokeWidth="4"
      />
      {emblem === 'shield' && (
        <>
          <path
            d="M60 18 L94 34 L88 74 L60 102 L32 74 L26 34 Z"
            fill="none"
            stroke={primary}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M60 36 L75 68 L60 84 L45 68 Z" fill={accent} />
        </>
      )}
      {emblem === 'crown' && (
        <>
          <path
            d="M24 78 L18 42 L42 60 L60 28 L78 60 L102 42 L96 78 Z"
            fill={primary}
            strokeLinejoin="round"
          />
          <rect x="24" y="84" width="72" height="9" rx="2" fill={accent} />
        </>
      )}
      {emblem === 'crosshair' && (
        <>
          <circle cx="60" cy="60" r="30" fill="none" stroke={primary} strokeWidth="5" />
          <line x1="60" y1="16" x2="60" y2="42" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="78" x2="60" y2="104" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="16" y1="60" x2="42" y2="60" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="78" y1="60" x2="104" y2="60" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="7" fill={primary} />
        </>
      )}
      {emblem === 'samurai' && (
        <>
          <path
            d="M22 26 L48 52 L60 38 L72 52 L98 26 L88 78 L60 98 L32 78 Z"
            fill="none"
            stroke={primary}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <polygon points="39,58 53,64 41,69" fill={accent} />
          <polygon points="81,58 67,64 79,69" fill={accent} />
        </>
      )}
      {emblem === 'flame' && (
        <>
          <path
            d="M60 18 C92 50 84 88 60 100 C36 88 28 50 60 18 Z"
            fill={primary}
          />
          <path d="M60 44 C76 62 72 86 60 94 C48 86 44 62 60 44 Z" fill={accent} />
        </>
      )}
      {emblem === 'hex' && (
        <polygon
          points="60,20 94,40 94,80 60,100 26,80 26,40"
          fill="none"
          stroke={primary}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const NicknameStudio: React.FC<NicknameStudioProps> = ({
  onCopyText,
  deviceLabel = '120 FPS Pro Calibration',
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('name');

  // Tab 1: Individual Name & Special Unicode
  const [rawName, setRawName] = useState('Tool Fire RG');
  const [selectedStyleId, setSelectedStyleId] = useState<string>(NICKNAME_STYLES[0].id);
  const [selectedFrameId, setSelectedFrameId] = useState<string>(NICKNAME_FRAMES[1].id);
  const [useInvisibleSpace, setUseInvisibleSpace] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNames, setSavedNames] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_NICKNAMES);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);

  // Tab 2: Clan / Guild / Studio & Bio Designer
  const [orgKeyword, setOrgKeyword] = useState('Tool Fire RG');
  const [orgType, setOrgType] = useState<OrgNameType>('clan');
  const [selectedTagPrefix, setSelectedTagPrefix] = useState(CLAN_TAGS_AND_SYMBOLS[0].tag);
  const [bioCategory, setBioCategory] = useState<'All' | 'VIP Attitude' | 'Pro Rusher' | 'Sniper King' | 'Studio / Guild'>('All');
  const [useFfColors, setUseFfColors] = useState(true);
  const [customBioText, setCustomBioText] = useState(
    '[FFD700]♛ TOOL FIRE RG ♛\n[FFFFFF]Naam Sunte Hi Lobby Silent\n[FF3B30]⚡ 1-Tap Specialist | 『RG』'
  );

  // Tab 3: Esports Logo, Avatar & Banner Maker
  const [bannerName, setBannerName] = useState('TOOL FIRE RG');
  const [bannerTag, setBannerTag] = useState('『RG』PRIME');
  const [bannerRole, setBannerRole] = useState('CS Headshot Rusher');
  const [emblemShape, setEmblemShape] = useState<EmblemShape>('crown');
  const [paletteId, setPaletteId] = useState<string>(STUDIO_PALETTES[0].id);

  const activePalette = useMemo(
    () => STUDIO_PALETTES.find((p) => p.id === paletteId) ?? STUDIO_PALETTES[0],
    [paletteId]
  );

  const formattedNickname = useMemo(
    () => buildFormattedNickname(rawName, selectedStyleId, selectedFrameId, useInvisibleSpace),
    [rawName, selectedStyleId, selectedFrameId, useInvisibleSpace]
  );

  const quickVariations = useMemo(() => {
    return NICKNAME_STYLES.slice(0, 6).map((style, idx) => {
      const frame = NICKNAME_FRAMES[(idx + 1) % NICKNAME_FRAMES.length];
      return {
        id: `${style.id}-${frame.id}`,
        styleName: style.name,
        text: buildFormattedNickname(rawName, style.id, frame.id, useInvisibleSpace),
      };
    });
  }, [rawName, useInvisibleSpace]);

  const generatedOrgNames = useMemo(
    () => generateOrgNames(orgKeyword, orgType, selectedTagPrefix),
    [orgKeyword, orgType, selectedTagPrefix]
  );

  const filteredBios = useMemo(() => {
    return BIO_TEMPLATES.filter(
      (item) => bioCategory === 'All' || item.category === bioCategory
    ).map((item) => {
      const raw = useFfColors ? item.ffColoredBio : item.cleanBio;
      const populated = raw
        .replace(/\{NAME\}/g, (rawName.trim() || 'PRIME').toUpperCase())
        .replace(/\{TAG\}/g, selectedTagPrefix.trim())
        .replace(/\{DEVICE\}/g, deviceLabel);
      return { ...item, populated };
    });
  }, [bioCategory, useFfColors, rawName, selectedTagPrefix, deviceLabel]);

  const handleInsertSymbol = (symbol: string) => {
    const input = inputRef.current;
    if (!input) {
      setRawName((prev) => `${prev}${symbol}`);
      return;
    }
    const start = input.selectionStart ?? rawName.length;
    const end = input.selectionEnd ?? rawName.length;
    const next = `${rawName.slice(0, start)}${symbol}${rawName.slice(end)}`;
    setRawName(next);
    requestAnimationFrame(() => {
      input.focus();
      const cursor = start + symbol.length;
      input.setSelectionRange(cursor, cursor);
    });
  };

  const handleCopy = (text: string, key: string, label = 'Copied') => {
    onCopyText(text, label);
    setCopiedId(key);
    setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1800);
  };

  const handleSaveNickname = () => {
    if (!formattedNickname || savedNames.includes(formattedNickname)) return;
    const next = [formattedNickname, ...savedNames].slice(0, 10);
    setSavedNames(next);
    try {
      localStorage.setItem(STORAGE_KEY_NICKNAMES, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleRemoveSaved = (name: string) => {
    const next = savedNames.filter((item) => item !== name);
    setSavedNames(next);
    try {
      localStorage.setItem(STORAGE_KEY_NICKNAMES, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="ff-nickname"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header + 3 Studio Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            Stylish Customization Studio
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Individual stylish name, special Unicode symbols, Clan/Guild/Studio names, VIP Attitude Bio designer, aur custom Esports Logo, Avatar &amp; Profile Banner banayein.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0E14] border border-slate-800 shrink-0 overflow-x-auto">
          {(
            [
              { id: 'name', label: 'Name & Unicode' },
              { id: 'clan-bio', label: 'Clan, Guild & Bio' },
              { id: 'logo-banner', label: 'Logo, Avatar & Banner' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStudioTab(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                studioTab === tab.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: INDIVIDUAL NAME MAKER & SPECIAL UNICODE */}
      {studioTab === 'name' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <label
                htmlFor="ff-name-input"
                className="block text-sm font-medium text-slate-200 mb-2"
              >
                Individual Gaming Name Likho
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={inputRef}
                  id="ff-name-input"
                  type="text"
                  maxLength={24}
                  value={rawName}
                  onChange={(e) => setRawName(e.target.value)}
                  placeholder="Jaise: Raistar, Prime, Sultan..."
                  className="flex-1 h-12 px-4 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-base focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setUseInvisibleSpace((prev) => !prev)}
                  className={`min-h-[48px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    useInvisibleSpace
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/50'
                      : 'bg-[#0B0E14] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  FF Invisible Space: {useInvisibleSpace ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[11px] text-slate-400 mr-1">Quick Nick:</span>
                {['Tool Fire RG', 'RG Ruhan', 'Prime', 'Sultan'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRawName(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      rawName === preset
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Styles */}
            <div>
              <div className="text-sm font-medium text-slate-200 mb-2">Font Style Chuno</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {NICKNAME_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyleId(style.id)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors ${
                      selectedStyleId === style.id
                        ? 'bg-amber-500 text-slate-950 border-amber-500 font-semibold'
                        : 'bg-[#0B0E14] text-slate-200 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-sm truncate">{style.sample}</div>
                    <div
                      className={`text-[11px] truncate ${
                        selectedStyleId === style.id ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {style.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Frames / Borders */}
            <div>
              <div className="text-sm font-medium text-slate-200 mb-2">Tag &amp; Symbol Frame</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {NICKNAME_FRAMES.map((frame) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => setSelectedFrameId(frame.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-center transition-colors ${
                      selectedFrameId === frame.id
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500 font-medium'
                        : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs truncate">
                      {frame.prefix || '—'} {frame.label} {frame.suffix || ''}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Grouped Special Unicode Characters */}
            <div className="space-y-3">
              <div className="text-sm font-medium text-slate-200">
                Special Unicode Characters (Tap to Insert)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SPECIAL_UNICODE_GROUPS.map((grp) => (
                  <div
                    key={grp.group}
                    className="p-3 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2"
                  >
                    <div className="text-[11px] text-slate-400 font-medium">{grp.group}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.items.map((item) => (
                        <button
                          key={`${grp.group}-${item.label}`}
                          type="button"
                          onClick={() => handleInsertSymbol(item.char)}
                          title={item.label}
                          className="min-h-[36px] min-w-[40px] px-2.5 py-1 rounded-lg bg-[#121722] border border-slate-800 hover:border-amber-500 text-slate-100 text-xs transition-colors"
                        >
                          {item.char === 'ㅤ' ? 'Space' : item.char}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live Output & Variations Column */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="bg-[#0B0E14] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Live Individual Name Preview</span>
                <span className="font-mono-tabular">
                  {Array.from(formattedNickname).length} chars
                </span>
              </div>

              <div className="py-5 px-4 rounded-xl bg-[#141A26] border border-slate-800 text-center break-all">
                <div className="text-2xl sm:text-3xl font-semibold text-white tracking-wide">
                  {formattedNickname}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(formattedNickname, 'main', 'Nickname')}
                  className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {copiedId === 'main' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Nickname Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Nickname</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSaveNickname}
                  aria-label="Save favorite nickname"
                  className="min-h-[46px] min-w-[46px] px-3.5 rounded-xl bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center justify-center transition-colors"
                  title="Favorite me save karein"
                >
                  <Heart className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Instant Variations */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Instant Stylish Variations</span>
              </div>

              <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#0B0E14] overflow-hidden">
                {quickVariations.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#141A26] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm text-white truncate">{item.text}</div>
                      <div className="text-[11px] text-slate-500">{item.styleName}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.text, item.id, 'Nickname')}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {savedNames.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400">Saved Favorite Nicknames</div>
                <div className="flex flex-wrap gap-2">
                  {savedNames.map((name) => (
                    <div
                      key={name}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0E14] border border-slate-800 text-xs text-slate-200"
                    >
                      <button
                        type="button"
                        onClick={() => handleCopy(name, name, 'Nickname')}
                        className="hover:text-amber-400 transition-colors"
                      >
                        {name}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSaved(name)}
                        aria-label="Remove saved nickname"
                        className="text-slate-500 hover:text-rose-400 ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CLAN, GUILD, STUDIO GUIDE NAME & BIO DESIGNER */}
      {studioTab === 'clan-bio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Clan / Guild / Studio Guide Name + Tag & Symbol Maker */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-2 text-base font-semibold text-white">
              <Users className="w-4 h-4 text-amber-400" />
              <span>Clan, Guild &amp; Studio Guide Name Maker</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'clan', label: 'Clan Name' },
                  { id: 'guild', label: 'Guild Name' },
                  { id: 'studio', label: 'Studio / Guide' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setOrgType(t.id)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                    orgType === t.id
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-slate-400">
                Apna Clan / Guild / Studio Keyword Likhein
              </label>
              <input
                type="text"
                maxLength={20}
                value={orgKeyword}
                onChange={(e) => setOrgKeyword(e.target.value)}
                placeholder="Jaise: Prime, Ruhan, Alpha, Sultan..."
                className="w-full h-11 px-4 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs text-slate-400">Tag aur Symbol Chuno</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CLAN_TAGS_AND_SYMBOLS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTagPrefix(item.tag)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs transition-colors truncate ${
                      selectedTagPrefix === item.tag
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-semibold'
                        : 'bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {item.tag} ({item.label})
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-xl bg-[#0B0E14] overflow-hidden">
              {generatedOrgNames.map((orgName) => (
                <div
                  key={orgName}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#141A26] transition-colors"
                >
                  <span className="text-sm text-white font-medium truncate">{orgName}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(orgName, orgName, 'Guild/Clan Name')}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === orgName ? 'Copied' : 'Copy'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: VIP Attitude & Pro Bio Designer */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-semibold text-white">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Bio Designer (VIP Attitude &amp; Pro Templates)</span>
              </div>
              <button
                type="button"
                onClick={() => setUseFfColors((prev) => !prev)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  useFfColors
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-[#0B0E14] border-slate-800 text-slate-300'
                }`}
              >
                FF Color Codes: {useFfColors ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'VIP Attitude', 'Pro Rusher', 'Sniper King', 'Studio / Guild'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBioCategory(cat)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      bioCategory === cat
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-[#0B0E14] text-slate-300 border border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            {/* Editable Bio Box */}
            <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Custom Bio Editor</span>
                <span className="font-mono-tabular">{customBioText.length} chars</span>
              </div>
              <textarea
                rows={3}
                value={customBioText}
                onChange={(e) => setCustomBioText(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-xs font-mono-tabular focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => handleCopy(customBioText, 'custom-bio', 'Custom Bio')}
                className="min-h-[40px] w-full px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedId === 'custom-bio' ? 'Bio Copied!' : 'Custom Bio Copy Karein'}</span>
              </button>
            </div>

            {/* Bio Templates List */}
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {filteredBios.map((bio) => (
                <div
                  key={bio.id}
                  className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-amber-400 font-medium">{bio.category}</div>
                      <div className="text-sm font-semibold text-white">{bio.title}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCustomBioText(bio.populated)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#121722] border border-slate-700 hover:border-amber-500 text-slate-200 text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(bio.populated, bio.id, bio.title)}
                        className="min-h-[32px] px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                      >
                        {copiedId === bio.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <pre className="text-xs text-slate-300 font-mono-tabular whitespace-pre-wrap leading-relaxed bg-[#121722] p-2.5 rounded-lg border border-slate-800/80">
                    {bio.populated}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ESPORTS LOGO CONCEPT, GAMING AVATAR IDEAS & PROFILE BANNER MAKER */}
      {studioTab === 'logo-banner' && (
        <div className="space-y-6">
          {/* Quick Avatar Concept Presets */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Gaming Avatar Ideas &amp; Profile Picture Template Concepts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {AVATAR_IDEA_CONCEPTS.map((idea) => {
                const isSelected = emblemShape === idea.emblem && paletteId === idea.paletteId;
                return (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => {
                      setEmblemShape(idea.emblem);
                      setPaletteId(idea.paletteId);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500'
                        : 'bg-[#0B0E14] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white truncate">{idea.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                      {idea.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-[#0B0E14] border border-slate-800">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Gaming Name (Banner &amp; Logo)
              </label>
              <input
                type="text"
                maxLength={16}
                value={bannerName}
                onChange={(e) => setBannerName(e.target.value)}
                placeholder="PRIME"
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Clan / Guild Tag</label>
              <input
                type="text"
                maxLength={18}
                value={bannerTag}
                onChange={(e) => setBannerTag(e.target.value)}
                placeholder="『TE』CLAN"
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Role / Title</label>
              <input
                type="text"
                maxLength={24}
                value={bannerRole}
                onChange={(e) => setBannerRole(e.target.value)}
                placeholder="CS Headshot Rusher"
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Emblem Icon</label>
              <select
                value={emblemShape}
                onChange={(e) => setEmblemShape(e.target.value as EmblemShape)}
                className="w-full h-10 px-3 rounded-lg bg-[#121722] border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="crown">Royal Crown Crest</option>
                <option value="samurai">Oni / Samurai Mask</option>
                <option value="crosshair">Sniper Crosshair</option>
                <option value="shield">Esports Shield</option>
                <option value="flame">Phoenix Flame</option>
                <option value="hex">Cyber Hex Emblem</option>
              </select>
            </div>
          </div>

          {/* Color Palette Swatches */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Color Theme:</span>
            {STUDIO_PALETTES.map((pal) => (
              <button
                key={pal.id}
                type="button"
                onClick={() => setPaletteId(pal.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                  paletteId === pal.id
                    ? 'bg-[#182030] border-amber-500 text-white'
                    : 'bg-[#0B0E14] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: pal.primary }}
                />
                <span>{pal.name}</span>
              </button>
            ))}
          </div>

          {/* Live Previews: 1:1 Logo/Avatar + 3:1 Profile Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Esports Logo & Gaming Avatar (1:1) */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800">
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Custom Esports Logo / PFP</span>
                </span>
                <span className="font-mono-tabular">600×600 PNG</span>
              </div>

              <div
                className="aspect-square w-full max-w-[260px] mx-auto rounded-2xl border-2 flex flex-col items-center justify-center p-6 text-center shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${activePalette.bgStart}, ${activePalette.bgEnd})`,
                  borderColor: activePalette.primary,
                }}
              >
                <EmblemSvg
                  emblem={emblemShape}
                  primary={activePalette.primary}
                  accent={activePalette.accent}
                  className="w-24 h-24 mb-3"
                />
                <div className="text-2xl font-extrabold tracking-wider text-white uppercase truncate max-w-full">
                  {bannerName || 'PRIME'}
                </div>
                <div
                  className="text-xs font-mono-tabular font-bold mt-1"
                  style={{ color: activePalette.primary }}
                >
                  {bannerTag || '『TE』CLAN'}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadEsportsAvatarPng({
                    name: bannerName,
                    tag: bannerTag,
                    emblem: emblemShape,
                    palette: activePalette,
                  })
                }
                className="min-h-[42px] w-full px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Avatar PNG</span>
              </button>
            </div>

            {/* Right: Profile Banner Maker (Gaming Name ke saath Banner Design) */}
            <div className="lg:col-span-8 flex flex-col justify-between gap-4 p-5 rounded-xl bg-[#0B0E14] border border-slate-800">
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                  <span>Profile Banner Maker (Gaming Name Design)</span>
                </span>
                <span className="font-mono-tabular">1200×400 PNG</span>
              </div>

              <div
                className="w-full min-h-[220px] rounded-2xl border-2 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden"
                style={{
                  background: `linear-gradient(125deg, ${activePalette.bgStart}, ${activePalette.bgEnd})`,
                  borderColor: activePalette.primary,
                }}
              >
                <EmblemSvg
                  emblem={emblemShape}
                  primary={activePalette.primary}
                  accent={activePalette.accent}
                  className="w-24 h-24 sm:w-28 sm:h-28 shrink-0"
                />
                <div className="text-center sm:text-left min-w-0 space-y-1.5">
                  <div
                    className="text-xs font-mono-tabular font-bold tracking-wider uppercase"
                    style={{ color: activePalette.primary }}
                  >
                    {bannerTag || '『TE』CLAN'} · {bannerRole || 'Pro Player'}
                  </div>
                  <div className="text-3xl sm:text-5xl font-black tracking-tight text-white uppercase truncate">
                    {bannerName || 'PRIME'}
                  </div>
                  <div
                    className="text-xs sm:text-sm font-medium"
                    style={{ color: activePalette.accent }}
                  >
                    {deviceLabel} · TE Prime Gaming
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadProfileBannerPng({
                    name: bannerName,
                    tag: bannerTag,
                    roleLabel: bannerRole,
                    deviceLabel,
                    emblem: emblemShape,
                    palette: activePalette,
                  })
                }
                className="min-h-[42px] w-full sm:w-auto sm:self-end px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Profile Banner PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
