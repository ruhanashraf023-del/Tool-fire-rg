import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Sparkles,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import esportsArenaImg from '../assets/images/wallpaper_esports_arena_1797067736969.jpg';
import sniperRidgeImg from '../assets/images/wallpaper_sniper_ridge_1797067737362.jpg';
import tacticalArmoryImg from '../assets/images/wallpaper_tactical_armory_1797067737305.jpg';
import charRusherImg from '../assets/images/char_rusher_striker_1797067738175.jpg';
import charSniperImg from '../assets/images/char_phantom_sniper_1797067738062.jpg';

type WallpaperCategory = 'all' | 'hd' | 'character' | 'banner';

interface WallpaperAsset {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<WallpaperCategory, 'all'>;
  categoryLabel: string;
  resolution: string;
  aspectClass: string;
  src: string;
  fileName: string;
}

const WALLPAPER_COLLECTION: WallpaperAsset[] = [
  {
    id: 'hd-esports-arena',
    title: 'Neon Esports Championship Stage',
    subtitle: '4K Widescreen Stage · Amber & Obsidian Glow',
    category: 'hd',
    categoryLabel: 'HD Gaming Wallpaper',
    resolution: '16:9 · 1920x1080 HD',
    aspectClass: 'aspect-video',
    src: esportsArenaImg,
    fileName: 'te-prime-esports-arena-hd.jpg',
  },
  {
    id: 'hd-sniper-ridge',
    title: 'Midnight Overwatch Sniper Ridge',
    subtitle: 'Tactical Night Skyline · High-Contrast Backdrop',
    category: 'hd',
    categoryLabel: 'HD Gaming Wallpaper',
    resolution: '16:9 · 1920x1080 HD',
    aspectClass: 'aspect-video',
    src: sniperRidgeImg,
    fileName: 'te-prime-sniper-ridge-hd.jpg',
  },
  {
    id: 'hd-tactical-armory',
    title: 'Golden Tactical Armory Loadout',
    subtitle: 'Pro Armory Bench · Matte Obsidian Theme',
    category: 'hd',
    categoryLabel: 'HD Gaming Wallpaper',
    resolution: '16:9 · 1920x1080 HD',
    aspectClass: 'aspect-video',
    src: tacticalArmoryImg,
    fileName: 'te-prime-tactical-armory-hd.jpg',
  },
  {
    id: 'char-rusher-striker',
    title: 'Crimson Rusher Striker',
    subtitle: 'Vertical Mobile Lockscreen · Close-Range Duelist',
    category: 'character',
    categoryLabel: 'Character Wallpaper',
    resolution: '9:16 · Mobile Portrait HD',
    aspectClass: 'aspect-[9/16] max-h-[420px] mx-auto',
    src: charRusherImg,
    fileName: 'te-prime-char-rusher-mobile.jpg',
  },
  {
    id: 'char-phantom-sniper',
    title: 'Phantom Tactical Sniper',
    subtitle: 'Vertical Mobile Lockscreen · Long-Range Marksman',
    category: 'character',
    categoryLabel: 'Character Wallpaper',
    resolution: '9:16 · Mobile Portrait HD',
    aspectClass: 'aspect-[9/16] max-h-[420px] mx-auto',
    src: charSniperImg,
    fileName: 'te-prime-char-phantom-sniper-mobile.jpg',
  },
  {
    id: 'banner-esports-profile',
    title: 'Championship YouTube / Guild Banner',
    subtitle: 'Clean 16:9 Profile Header · Ready for Social Bio',
    category: 'banner',
    categoryLabel: 'Profile Banner',
    resolution: '16:9 · Profile Cover',
    aspectClass: 'aspect-video',
    src: esportsArenaImg,
    fileName: 'te-prime-profile-banner-arena.jpg',
  },
  {
    id: 'banner-armory-profile',
    title: 'Prime Armory Clan Header Banner',
    subtitle: 'Tactical Gold & Slate Profile Cover',
    category: 'banner',
    categoryLabel: 'Profile Banner',
    resolution: '16:9 · Profile Cover',
    aspectClass: 'aspect-video',
    src: tacticalArmoryImg,
    fileName: 'te-prime-profile-banner-armory.jpg',
  },
];

interface ThemeBackdropCard {
  id: string;
  label: string;
  subtitle: string;
  stops: [string, string, string];
  accent: string;
}

const THEME_BACKDROP_CARDS: ThemeBackdropCard[] = [
  {
    id: 'theme-red-ops',
    label: 'TE PRIME · RED OPS',
    subtitle: 'Crimson & Obsidian Pro Theme',
    stops: ['#370b14', '#141418', '#5c101b'],
    accent: '#fbbf24',
  },
  {
    id: 'theme-dark-elite',
    label: 'DARK ELITE',
    subtitle: 'Stealth Charcoal Tactical',
    stops: ['#0d0f14', '#1f2430', '#4f0c18'],
    accent: '#f59e0b',
  },
  {
    id: 'theme-headshot-mode',
    label: 'HEADSHOT MODE',
    subtitle: 'High-Contrast Red-Number Theme',
    stops: ['#2b070e', '#090b10', '#7a1420'],
    accent: '#ef4444',
  },
  {
    id: 'theme-clutch-king',
    label: 'CLUTCH KING',
    subtitle: 'Championship Amber Obsidian',
    stops: ['#141824', '#2d1c0c', '#0b0e14'],
    accent: '#f59e0b',
  },
];

function downloadThemeBackdropPng(card: ThemeBackdropCard) {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, card.stops[0]);
  grad.addColorStop(0.55, card.stops[1]);
  grad.addColorStop(1, card.stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = card.accent;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 92px sans-serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText(card.label, 96, canvas.height - 130);

  ctx.fillStyle = card.accent;
  ctx.font = '600 34px monospace';
  ctx.fillText(`TE PRIME GAMING · ${card.subtitle.toUpperCase()}`, 98, canvas.height - 80);

  const link = document.createElement('a');
  link.download = `${card.id}-1920x1080.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

interface WallpaperGallerySectionProps {
  onOpenStudio?: () => void;
}

export const WallpaperGallerySection: React.FC<WallpaperGallerySectionProps> = ({
  onOpenStudio,
}) => {
  const [filter, setFilter] = useState<WallpaperCategory>('all');
  const [previewItem, setPreviewItem] = useState<WallpaperAsset | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    if (filter === 'all') return WALLPAPER_COLLECTION;
    return WALLPAPER_COLLECTION.filter((item) => item.category === filter);
  }, [filter]);

  return (
    <section
      id="wallpapers"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header & Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <ImageIcon className="w-6 h-6 text-amber-400" />
            <span>Gaming Wallpapers &amp; Profile Banners</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            HD gaming backgrounds, mobile character lockscreens aur profile cover banners 1-click download karein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Gallery', icon: Layers },
              { id: 'hd', label: 'HD Gaming', icon: ImageIcon },
              { id: 'character', label: 'Characters (9:16)', icon: User },
              { id: 'banner', label: 'Profile Banners', icon: Sparkles },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                    : 'bg-[#0B0E14] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Gaming Name Banner Studio Callout */}
      <div className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-slate-300">
          Apne khud ke gaming name, clan tag aur logo ke saath custom PNG Profile Banner banana chahte hain?
        </div>
        {onOpenStudio ? (
          <button
            type="button"
            onClick={onOpenStudio}
            className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-amber-400 border border-amber-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Custom Name Banner Maker</span>
          </button>
        ) : (
          <a
            href="#ff-nickname"
            className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-amber-400 border border-amber-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Custom Name Banner Maker</span>
          </a>
        )}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => {
          const hasFailed = Boolean(failedIds[item.id]);
          return (
            <div
              key={item.id}
              className="rounded-xl bg-[#0B0E14] border border-slate-800 overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#090C11] p-3 border-b border-slate-800/80">
                <div
                  className={`relative w-full overflow-hidden rounded-lg bg-[#121722] ${item.aspectClass}`}
                >
                  {hasFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-slate-400">
                      <ImageIcon className="w-6 h-6 text-amber-400 mb-1.5" />
                      <span>{item.title}</span>
                    </div>
                  ) : (
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedIds((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono-tabular text-amber-400">
                    {item.categoryLabel} · {item.resolution}
                  </div>
                  <h3 className="text-base font-semibold text-white mt-0.5">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{item.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewZoom(1);
                      setPreviewItem(item);
                    }}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    <span>Preview</span>
                  </button>
                  <a
                    href={item.src}
                    download={item.fileName}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Built-In Signature Theme Wallpapers (Instant HD PNG Export) */}
      <div className="pt-5 border-t border-slate-800/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h3 className="text-sm font-semibold text-white">Signature TE Prime Theme Backdrops</h3>
          <span className="text-xs text-slate-400">
            Original app-generated graphics · 1920×1080 HD PNG Download
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {THEME_BACKDROP_CARDS.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-slate-800 overflow-hidden bg-[#0B0E14] flex flex-col justify-between"
            >
              <div
                style={{
                  background: `linear-gradient(135deg, ${card.stops[0]}, ${card.stops[1]} 55%, ${card.stops[2]})`,
                }}
                className="h-32 p-4 flex flex-col justify-end border-b border-slate-800/80"
              >
                <div className="text-sm font-bold text-white tracking-wide">{card.label}</div>
                <div className="text-[11px] text-slate-300">{card.subtitle}</div>
              </div>
              <div className="p-3">
                <button
                  type="button"
                  onClick={() => downloadThemeBackdropPng(card)}
                  className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#182030] hover:bg-amber-500 hover:text-slate-950 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download 1080p PNG</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#121722] border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono-tabular text-amber-400">
                  {previewItem.categoryLabel} · {previewItem.resolution} · Zoom {previewZoom.toFixed(1)}x
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">{previewItem.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  disabled={previewZoom <= 1}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 disabled:opacity-40"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                  <span>-</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                  disabled={previewZoom >= 2.5}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Zoom +</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom(1)}
                  disabled={previewZoom === 1}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-[#090C11] flex items-center justify-center max-h-[70vh] overflow-auto">
              <img
                src={previewItem.src}
                alt={previewItem.title}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${previewZoom})`,
                  transformOrigin: 'center top',
                }}
                className="max-h-[62vh] w-auto rounded-lg object-contain transition-transform duration-150"
              />
            </div>

            <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">{previewItem.subtitle}</span>
              <a
                href={previewItem.src}
                download={previewItem.fileName}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Download HD Image</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
