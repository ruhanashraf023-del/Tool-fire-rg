import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { ExternalLink, Play, RefreshCw, Sparkles, Volume2, X, Youtube } from 'lucide-react';
import { db } from '../firebase';

export interface LatestYouTubeVideo {
  videoId: string;
  title: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  watchUrl: string;
  embedUrl: string;
  thumbnailUrl: string;
  channelUrl: string;
}

interface NewVideoPopupModalProps {
  isOpen: boolean;
  onOpenAuto: () => void;
  onClose: () => void;
  onVideoLoaded?: (video: LatestYouTubeVideo) => void;
}

const SESSION_POPUP_SEEN_KEY = 'te_prime_video_popup_seen_session_v1';
const LAST_SEEN_VIDEO_KEY = 'te_prime_last_seen_video_id_v1';

export const NewVideoPopupModal: React.FC<NewVideoPopupModalProps> = ({
  isOpen,
  onOpenAuto,
  onClose,
  onVideoLoaded,
}) => {
  const [video, setVideo] = useState<LatestYouTubeVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mutedAutoplay, setMutedAutoplay] = useState(true);

  const fetchLatestVideo = async (autoTriggerModal: boolean) => {
    setLoading(true);
    setErrorMsg(null);

    let channelParam = 'https://youtube.com/@ruhan_gaming369';
    try {
      const snap = await getDoc(doc(db, 'settings', 'social_links'));
      if (snap.exists()) {
        const data = snap.data() as { youtubeUrl?: string };
        if (typeof data.youtubeUrl === 'string' && data.youtubeUrl.trim().length > 0) {
          channelParam = data.youtubeUrl.trim();
        }
      }
    } catch {
      // Fallback to default handle
    }

    try {
      const resp = await fetch(
        `/api/youtube-latest?channel=${encodeURIComponent(channelParam)}`
      );
      const data = (await resp.json()) as LatestYouTubeVideo & { error?: string };
      if (!resp.ok || !data.videoId) {
        setErrorMsg(data.error || 'Latest video abhi load nahi ho paya.');
        setLoading(false);
        if (autoTriggerModal) {
          try {
            const seenSession = sessionStorage.getItem(SESSION_POPUP_SEEN_KEY);
            if (!seenSession) {
              sessionStorage.setItem(SESSION_POPUP_SEEN_KEY, '1');
              onOpenAuto();
            }
          } catch {
            onOpenAuto();
          }
        }
        return;
      }

      setVideo(data);
      onVideoLoaded?.(data);

      if (autoTriggerModal) {
        try {
          const seenSession = sessionStorage.getItem(SESSION_POPUP_SEEN_KEY);
          const lastVideoId = localStorage.getItem(LAST_SEEN_VIDEO_KEY);
          if (!seenSession || lastVideoId !== data.videoId) {
            sessionStorage.setItem(SESSION_POPUP_SEEN_KEY, '1');
            localStorage.setItem(LAST_SEEN_VIDEO_KEY, data.videoId);
            onOpenAuto();
          }
        } catch {
          onOpenAuto();
        }
      }
    } catch {
      setErrorMsg('YouTube server se connect nahi ho paya.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchLatestVideo(true);
    }, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isOpen) return null;

  const embedSrc = video
    ? `https://www.youtube.com/embed/${video.videoId}?autoplay=1&mute=${mutedAutoplay ? 1 : 0}&rel=0`
    : null;

  const formattedDate = video?.publishedAt
    ? new Date(video.publishedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-video-popup-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl bg-[#121722] border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Banner */}
        <div className="px-5 py-4 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-[#121722] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Check Out My New Video</span>
              </div>
              <h2
                id="new-video-popup-title"
                className="text-base sm:text-lg font-bold text-white truncate"
              >
                {video ? video.title : 'RG_Ruhan_gaming Latest Upload'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close new video popup"
            className="w-9 h-9 rounded-xl bg-[#0B0E14] border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auto-Playing Video Frame */}
        <div className="p-5 space-y-4">
          {loading ? (
            <div className="aspect-video w-full rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col items-center justify-center gap-3 text-slate-400">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
              <p className="text-xs sm:text-sm">YouTube ka latest video auto-load ho raha hai...</p>
            </div>
          ) : embedSrc && video ? (
            <div className="space-y-3">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800">
                <iframe
                  key={`${video.videoId}-${mutedAutoplay ? 'm' : 'u'}`}
                  src={embedSrc}
                  title={video.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{video.channelTitle}</span>
                  {formattedDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Uploaded {formattedDate}</span>
                    </>
                  )}
                </div>

                {mutedAutoplay && (
                  <button
                    type="button"
                    onClick={() => setMutedAutoplay(false)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Sound On Karein</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-[#0B0E14] border border-slate-800 text-center space-y-3">
              <Youtube className="w-8 h-8 text-rose-500 mx-auto" />
              <div className="text-sm font-semibold text-white">
                {errorMsg || 'Latest YouTube video ready hai!'}
              </div>
              <p className="text-xs text-slate-400">
                Neeche button dabakar seedha YouTube channel par latest video dekh sakte hain.
              </p>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => fetchLatestVideo(false)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Check Latest Upload</span>
            </button>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#182030] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
              >
                App Continue Karein
              </button>
              <a
                href={video?.watchUrl || 'https://youtube.com/@ruhan_gaming369'}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>YouTube Par Open Karein</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
