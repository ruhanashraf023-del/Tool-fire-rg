import React, { useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Crosshair,
  Map as MapIcon,
  Maximize2,
  Navigation,
  RotateCcw,
  Shield,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface MapStrategyScenario {
  id: string;
  tabLabel: string;
  zoneTitle: string;
  zoneType: string;
  imageSrc: string;
  imageAlt: string;
  dropSpots: string;
  arsenalAndLoot: string;
  rotationPath: string;
  endGameHold: string;
  earlyGamePlan: string;
  midGamePlan: string;
  lateGamePlan: string;
  squadRoles: {
    igl: string;
    rusher: string;
    sniper: string;
    support: string;
  };
  mistakeToAvoid: string;
}

const MAP_SCENARIOS: MapStrategyScenario[] = [
  {
    id: 'overview',
    tabLabel: 'Full Loot & Rotation Map',
    zoneTitle: 'Bermuda Complete Resource & Zipline Blueprint',
    zoneType: 'Master Map Analysis · Arsenals, Vending, Launch Pads & Ziplines',
    imageSrc: '/assets/aistudio/IMG_20261212_150311_353_8cfcc6b9.jpg',
    imageAlt: 'Bermuda complete tactical map showing Arsenals, Vending Machines, War Chests, Ziplines and Launch Pads',
    dropSpots: 'Safe Split: Mars Electric / Shipyard / Kota Tua · Hot Drop: Peak / Clock Tower / Factory',
    arsenalAndLoot: '5 Key Arsenals (Plantation, Hangar-Clock Road, Peak, Pochinok-Factory, Kota Tua-Cape Town) + Vending clusters at Peak, Pochinok, Mill & Observatory.',
    rotationPath: 'Hamesha Peak-Kota-Pochinok zipline triangle ya Observatory-Hangar Launch Pad use karke Zone 2 se pehle center control lein.',
    endGameHold: 'Final zone predict karne ke liye Zone 2 cut dekhein aur high-ground compound ya Arsenal cover par shift karein.',
    earlyGamePlan: 'Drop karte hi 90 seconds mein 1 AR/SMG + Level 2 vest + kam se kam 600 FF Coins loot kar Arsenal ya Vending rush karein.',
    midGamePlan: 'Zone 2 circle reveal hote hi open ground cross mat karein; vehicle ya zipline se strong brick cover compound capture karein.',
    lateGamePlan: 'Gloo walls (6+) aur Grenades/Flashbangs bachakar rakhein; last 3 squads mein third-party fight ka wait karke push karein.',
    squadRoles: {
      igl: 'Zone 2 cut read karke early rotation call aur Arsenal key spend decide karein.',
      rusher: 'Compound entry clear karna aur MP40/M1887 se close knock nikalna.',
      sniper: 'Zipline/Ridge crosses par cover fire aur AWM/Woodpecker se knock confirm karna.',
      support: 'FF Coins collect karke Vending se Gloo/Super Medkit aur Revive point control karna.',
    },
    mistakeToAvoid: 'Zone 2 shuru hone ke baad open field (Bimasakti–Peak slope) paidal cross karna sabse bada third-party trap hai.',
  },
  {
    id: 'graveyard',
    tabLabel: 'Zone 1: Graveyard',
    zoneTitle: 'North-West Pull -> Graveyard Final Zone Strategy',
    zoneType: 'Zone Shift: Bullseye / Shipyard -> Graveyard South Houses',
    imageSrc: '/assets/aistudio/IMG-20261212-WA0006_963ca03a.jpg',
    imageAlt: 'Bermuda Zone 1 to Zone 4 shrinking onto Graveyard in the North-West',
    dropSpots: 'Best Drop: Bullseye ya Shipyard (fast loot + zero early sandwich) · Backup: Plantation East',
    arsenalAndLoot: 'Bullseye Vending + War Chests se Level 3 armor banayein; Plantation Arsenal clear karke Katulistiwa ridge par aayein.',
    rotationPath: 'Bullseye -> Katulistiwa upper ridge -> Graveyard North-East compound (Zone 3 se pehle hold karein).',
    endGameHold: 'Graveyard ke center cement houses aur boundary wall cover sabse strong hain — neeche road par mat fasein.',
    earlyGamePlan: 'Shipyard ya Bullseye mein fast loot karke 1 vehicle uthayein taaki Observatory ya Plantation se aane wali teams ko block kar sakein.',
    midGamePlan: 'Zone 2 mein Katulistiwa-Graveyard road cross karne ke bajay Bullseye ke peeche wali pahadi (high ground) se rotate karein.',
    lateGamePlan: 'Observatory se aane wale Launch Pad push par nazar rakhein; Graveyard stone walls ke peeche crossfire setup rakhein.',
    squadRoles: {
      igl: 'Zone 2 Bullseye cut dekhte hi Graveyard central house lock karwayein.',
      rusher: 'Graveyard L-shape house aur boundary corner control hold karein.',
      sniper: 'Katulistiwa aur Observatory hillside rotations par free knocks nikalen.',
      support: 'Bullseye Vending se 10+ Gloo Walls aur Inhalers stock karein.',
    },
    mistakeToAvoid: 'Katulistiwa ke neeche wale open road par rukna — Observatory aur Graveyard dono upar se easily beam kar dete hain.',
  },
  {
    id: 'pochinok',
    tabLabel: 'Zone 2: Pochinok',
    zoneTitle: 'South-Central Pull -> Pochinok Final Zone Strategy',
    zoneType: 'Zone Shift: Factory / Peak South -> Pochinok NE Compound',
    imageSrc: '/assets/aistudio/IMG-20261212-WA0005_3adccbdf.jpg',
    imageAlt: 'Bermuda Zone 1 to Zone 4 shrinking onto Pochinok between Factory, Peak and Kota Tua',
    dropSpots: 'Best Drop: Mars Electric ya Kota Tua (safe tokens + quick entry) · Aggro: Pochinok / Factory',
    arsenalAndLoot: 'Factory–Pochinok road par Arsenal vault + Pochinok & Mars Electric Vending Machines se full loadout upgrade milega.',
    rotationPath: 'Mars Electric -> Pochinok back ridge -> North-East Double-Story Compound (Kota Tua road junction ke paas).',
    endGameHold: 'Pochinok NE two-story houses aur boundary wall final circle ke center mein aate hain; Peak slope se aane walon ko zone edge par rokein.',
    earlyGamePlan: 'Mars Electric mein uninterrupted loot + tokens jama karke Pochinok-Factory Arsenal unlock karein.',
    midGamePlan: 'Factory aur Peak ke beech fight hone dein; aap Kota Tua–Pochinok side road se quietly NE compound capture karein.',
    lateGamePlan: 'Factory aur Peak ki taraf se aane wali late teams par gatekeep karein; last circle mein double-story windows + grenade spam use karein.',
    squadRoles: {
      igl: 'Peak ya Kota Tua zipline rotation check karke right-side compound lock karein.',
      rusher: 'Pochinok main street houses mein close-range 1v1 aur grenade entry karein.',
      sniper: 'Peak ki pahadi aur Factory gate se utarne wale enemies ko tag karein.',
      support: 'Pochinok Vending ke paas backup revive cover aur Gloo supply manage karein.',
    },
    mistakeToAvoid: 'Factory ke andar ya Sentosa bridge par Zone 3 tak wait karna — bridge aur open ground par gatekeep ho jayega.',
  },
  {
    id: 'mill',
    tabLabel: 'Zone 3: Mill',
    zoneTitle: 'North-East Pull -> Mill High-Ground Final Zone',
    zoneType: 'Zone Shift: Riverside / Keraton -> Mill Hilltop Compound',
    imageSrc: '/assets/aistudio/IMG-20261212-WA0004_3308cb6e.jpg',
    imageAlt: 'Bermuda Zone 1 to Zone 4 shrinking onto Mill in the North-East',
    dropSpots: 'Best Drop: Cape Town ya Riverside (early rotation edge) · Direct Hold: Mill',
    arsenalAndLoot: 'Mill ke top par Vending Machine + War Chests aur Cape Town / Kota Tua Arsenal se high-tier guns milti hain.',
    rotationPath: 'Cape Town -> Keraton zipline ya back hill road -> Mill East Warehouse (Zone 2 end hone se pehle top pahunch jayein).',
    endGameHold: 'Mill ka upper warehouse aur broken wall ridge pure Riverside aur Keraton ko dominate karta hai.',
    earlyGamePlan: 'Agar Mill par 2+ squads drop karein to Riverside ya Keraton par safe loot karke 1 Jeep/Bike se upar rush karein.',
    midGamePlan: 'Plantation dam bridge cross karna risky hota hai; north curve road ya Keraton side hill se Mill climb karein.',
    lateGamePlan: 'High ground kabhi mat chhodein — neeche Riverside road aur Keraton slope par zone push karne walon ko upar se finish karein.',
    squadRoles: {
      igl: 'Mill top warehouse vs lower road decide karke top compound secure karein.',
      rusher: 'Mill ke andar warehouse stairs aur container cover par close fight jeetein.',
      sniper: 'Riverside bridge aur Plantation dam crossing par long-range knocks dein.',
      support: 'Mill Vending + upper ridge cover se team ko Gloo aur smoke/smoke-nades dein.',
    },
    mistakeToAvoid: 'Zone 3 mein Mill ke neeche road par ruke rehna — Mill hilltop se height advantage 100% lethal hota hai.',
  },
  {
    id: 'observatory',
    tabLabel: 'Zone 4: Observatory',
    zoneTitle: 'Far-West Pull -> Observatory Radar Hill Strategy',
    zoneType: 'Zone Shift: Hangar / Graveyard -> Observatory Hilltop',
    imageSrc: '/assets/aistudio/IMG-20261212-WA0003_2f173051.jpg',
    imageAlt: 'Bermuda Zone 1 to Zone 4 shrinking onto Observatory in the Far West',
    dropSpots: 'Best Drop: Rim Nam Village ya Hangar (fast rotation access) · Direct: Observatory',
    arsenalAndLoot: 'Hangar–Clock Tower Arsenal + Observatory Vending Machine + Observatory Launch Pad sabse bada tactical tool hai.',
    rotationPath: 'Hangar / Rim Nam -> Hangar Launch Pad ya West hill road -> Observatory radar dome & west side stone wall.',
    endGameHold: 'Observatory ka main radar building aur Graveyard-facing parapet sabse safe height cover hai.',
    earlyGamePlan: 'Hangar ya Rim Nam mein jaldi loot poori karke Hangar–Clock Tower Arsenal key use karein.',
    midGamePlan: 'Zone 2 West pull dikhte hi Observatory hill climb kar lein; late climb karne par Graveyard teams upar se fire karengi.',
    lateGamePlan: 'Observatory Launch Pad se aane wale last-second flyers ko mid-air beam karein aur radar building stairs control rakhein.',
    squadRoles: {
      igl: 'Observatory radar building roof/stairs control hold rakhne ki call dein.',
      rusher: 'Staircase aur west courtyard push karne wali squads ko shotgun/SMG se rokein.',
      sniper: 'Hangar runway aur Graveyard road se aane wali teams ko lock karein.',
      support: 'Observatory Vending use karke Level 3 vest repair aur Gloo wall stack karein.',
    },
    mistakeToAvoid: 'Zone 3 ke baad Hangar runway ke open tarmac par fasna — Observatory top se har angle exposed rehta hai.',
  },
];

interface BermudaMapStrategySectionProps {
  onCopyText: (text: string, label?: string) => void;
}

export const BermudaMapStrategySection: React.FC<BermudaMapStrategySectionProps> = ({
  onCopyText,
}) => {
  const [selectedId, setSelectedId] = useState<string>(MAP_SCENARIOS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setMapZoom(1);
  };

  const handleZoomIn = () => setMapZoom((z) => Math.min(3, Number((z + 0.5).toFixed(1))));
  const handleZoomOut = () => setMapZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))));
  const handleResetZoom = () => setMapZoom(1);

  const active =
    MAP_SCENARIOS.find((item) => item.id === selectedId) ?? MAP_SCENARIOS[0];

  const handleCopyStrategy = () => {
    const text = [
      `TE Prime Bermuda Strategy — ${active.zoneTitle}`,
      `Drop: ${active.dropSpots}`,
      `Loot/Arsenal: ${active.arsenalAndLoot}`,
      `Rotation: ${active.rotationPath}`,
      `End-Game Hold: ${active.endGameHold}`,
      `Avoid: ${active.mistakeToAvoid}`,
    ].join('\n');
    onCopyText(text, 'Map Strategy');
    setCopiedId(active.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section
      id="map-strategy"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <MapIcon className="w-6 h-6 text-amber-400" />
            <span>Bermuda Map &amp; Zone Rotation Strategy</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Har final zone ending (Graveyard, Pochinok, Mill, Observatory) aur complete loot map ke hisaab se winning squad strategy.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyStrategy}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          {copiedId === active.id ? (
            <>
              <Check className="w-4 h-4" />
              <span>Strategy Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy Zone Strategy</span>
            </>
          )}
        </button>
      </div>

      {/* 5 Map Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {MAP_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => handleSelectScenario(scenario.id)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
              selectedId === scenario.id
                ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            {scenario.tabLabel}
          </button>
        ))}
      </div>

      {/* Map Visual + Tactical Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Annotated Uploaded Map with Interactive Zoom Controls */}
        <div className="lg:col-span-5 bg-[#0B0E14] border border-slate-800 rounded-xl p-3 space-y-2.5">
          {/* Zoom Toolbar */}
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-800/80">
            <span className="text-xs font-mono-tabular text-amber-400">
              Zoom {mapZoom.toFixed(1)}x
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={mapZoom <= 1}
                aria-label="Zoom out map"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#121722] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 disabled:opacity-40 transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" />
                <span>-</span>
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={mapZoom >= 3}
                aria-label="Zoom in map"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Zoom +</span>
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                disabled={mapZoom === 1}
                aria-label="Reset map zoom"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#121722] hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 flex items-center gap-1 disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>1x</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Full screen zoom map"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#182030] hover:bg-slate-800 border border-slate-700 text-xs text-amber-400 flex items-center gap-1 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full</span>
              </button>
            </div>
          </div>

          <div className="relative w-full aspect-square rounded-lg overflow-auto bg-[#090C11]">
            {failedImages[active.id] ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400">
                <MapIcon className="w-8 h-8 text-amber-400 mb-2" />
                <span>{active.zoneTitle}</span>
              </div>
            ) : (
              <div
                style={{
                  width: `${mapZoom * 100}%`,
                  height: `${mapZoom * 100}%`,
                }}
                className="min-w-full min-h-full transition-all duration-150"
              >
                <img
                  src={active.imageSrc}
                  alt={active.imageAlt}
                  referrerPolicy="no-referrer"
                  onClick={() => (mapZoom < 2 ? handleZoomIn() : handleResetZoom())}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [active.id]: true,
                    }))
                  }
                  className="w-full h-full object-contain bg-[#090C11] cursor-zoom-in"
                />
              </div>
            )}
          </div>
          <div className="px-1 text-xs text-slate-400 font-mono-tabular">
            {active.zoneType} · {mapZoom > 1 ? 'Scroll / drag map to inspect loot & roads' : 'Tap map or Zoom + to inspect'}
          </div>
        </div>

        {/* Right: Step-by-Step Winning Strategy */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
            <h3 className="text-lg font-bold text-white">{active.zoneTitle}</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
                <div className="text-amber-400 font-semibold flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Best Drop Spots</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{active.dropSpots}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
                <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Arsenal &amp; Vending Loot</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{active.arsenalAndLoot}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
                <div className="text-sky-400 font-semibold flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Safe Rotation Route</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{active.rotationPath}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
                <div className="text-rose-400 font-semibold flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Final Zone Hold</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{active.endGameHold}</p>
              </div>
            </div>
          </div>

          {/* 3-Phase Match Plan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-800 rounded-xl bg-[#0B0E14] divide-y sm:divide-y-0 sm:divide-x divide-slate-800 text-xs">
            <div className="p-4 space-y-1">
              <div className="font-semibold text-amber-400">Early Game (Zone 1)</div>
              <p className="text-slate-300 leading-relaxed">{active.earlyGamePlan}</p>
            </div>
            <div className="p-4 space-y-1">
              <div className="font-semibold text-sky-400">Mid Rotation (Zone 2–3)</div>
              <p className="text-slate-300 leading-relaxed">{active.midGamePlan}</p>
            </div>
            <div className="p-4 space-y-1">
              <div className="font-semibold text-emerald-400">Booyah End (Zone 4+)</div>
              <p className="text-slate-300 leading-relaxed">{active.lateGamePlan}</p>
            </div>
          </div>

          {/* 4-Player Squad Roles */}
          <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-3">
            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-400" />
              <span>4-Player Squad Role Callouts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="text-slate-300">
                <strong className="text-amber-400">IGL:</strong> {active.squadRoles.igl}
              </div>
              <div className="text-slate-300">
                <strong className="text-rose-400">Primary Rusher:</strong> {active.squadRoles.rusher}
              </div>
              <div className="text-slate-300">
                <strong className="text-sky-400">Sniper / Marksman:</strong> {active.squadRoles.sniper}
              </div>
              <div className="text-slate-300">
                <strong className="text-emerald-400">Support / Nader:</strong> {active.squadRoles.support}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-rose-300">
              <strong>Mistake To Avoid:</strong> {active.mistakeToAvoid}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Map Zoom Modal */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${active.zoneTitle} Fullscreen Zoom`}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="max-w-5xl w-full bg-[#121722] border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono-tabular text-amber-400">
                  Zoom {mapZoom.toFixed(1)}x · {active.tabLabel}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white">{active.zoneTitle}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={mapZoom <= 1}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 disabled:opacity-40"
                >
                  <ZoomOut className="w-4 h-4" />
                  <span>Out</span>
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={mapZoom >= 3}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                >
                  <ZoomIn className="w-4 h-4" />
                  <span>Zoom +</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  disabled={mapZoom === 1}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 disabled:opacity-40"
                >
                  Reset 1x
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Close map zoom"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#090C11] p-3">
              <div
                style={{
                  width: `${mapZoom * 100}%`,
                  margin: '0 auto',
                }}
                className="transition-all duration-150"
              >
                <img
                  src={active.imageSrc}
                  alt={active.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto rounded-lg object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
