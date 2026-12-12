import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface CoachRequestBody {
  message?: unknown;
  history?: unknown;
  context?: {
    phone?: unknown;
    ramGb?: unknown;
    storageGb?: unknown;
    fingers?: unknown;
    playstyle?: unknown;
    game?: unknown;
  };
}

app.post('/api/ai-coach', async (req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error:
        'AI Coach key configure nahi hai. Settings > Secrets panel me GEMINI_API_KEY add karein.',
    });
    return;
  }

  const body = (req.body ?? {}) as CoachRequestBody;
  if (typeof body.message !== 'string' || !body.message.trim()) {
    res.status(400).json({ error: 'Valid question message bhejein.' });
    return;
  }

  const userMessage = body.message.trim().slice(0, 1500);
  const rawHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
  const safeHistory: ChatTurn[] = rawHistory
    .filter(
      (turn): turn is ChatTurn =>
        typeof turn === 'object' &&
        turn !== null &&
        (turn.role === 'user' || turn.role === 'model') &&
        typeof turn.text === 'string' &&
        turn.text.trim().length > 0
    )
    .map((turn) => ({
      role: turn.role,
      text: turn.text.trim().slice(0, 1500),
    }));

  const ctx = body.context ?? {};
  const deviceSummary = [
    typeof ctx.phone === 'string' ? `Device: ${ctx.phone}` : '',
    typeof ctx.ramGb === 'number' ? `RAM: ${ctx.ramGb}GB` : '',
    typeof ctx.storageGb === 'number' ? `Storage: ${ctx.storageGb}GB` : '',
    typeof ctx.fingers === 'string' ? `Finger Setup: ${ctx.fingers}` : '',
    typeof ctx.playstyle === 'string' ? `Playstyle: ${ctx.playstyle}` : '',
    typeof ctx.game === 'string' ? `Game: ${ctx.game}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const systemInstruction = [
    'You are TE Prime AI Coach — an elite, friendly Free Fire MAX & Mobile Esports Coach inside the TE Prime Gaming app.',
    'Respond in clear, natural Hinglish (easy Hindi + English gaming terms) unless the user asks in pure English or pure Hindi.',
    'Expertise: Sensitivity tuning (0-200 Free Fire scale, Red Dot, 2x, 4x, Sniper, Free Look, Fire Button %), 2-to-6 finger HUD layouts, Sit-Up Gloo Wall drills, Character + Pet combos, Weapon comparisons, Bermuda/Purgatory/Kalahari zone rotations, and the official Free Fire Esports Roadmap (FFIC, FFWS, FFMAI qualifiers, point tables, squad roles IGL/Rusher/Support/Sniper).',
    'STRICT FAIR-PLAY RULE: Never provide, suggest, or help with hacks, cheats, aimbots, scripts, injectors, mod menus, GFX/OBB file edits, or unfair macros. Always emphasize manual skill, practice drills, and in-game settings.',
    deviceSummary ? `Current Player Setup: ${deviceSummary}` : '',
    'Keep answers practical, structured with concise bullets, and directly actionable (120-260 words unless detailed roadmap requested).',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      config: {
        systemInstruction,
      },
      history: safeHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
    });

    const response = await chat.sendMessage({
      message: userMessage,
    });

    const replyText = response.text?.trim();
    if (!replyText) {
      res.status(502).json({ error: 'AI Coach se empty response aaya. Dobara try karein.' });
      return;
    }

    res.json({ reply: replyText });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI Coach request failed.';
    const status = message.includes('429')
      ? 429
      : message.includes('403') || message.includes('401')
      ? 403
      : 500;
    res.status(status).json({ error: message });
  }
});

interface YouTubeLatestResult {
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

const YOUTUBE_CACHE_TTL_MS = 5 * 60 * 1000;
const youtubeCache = new Map<string, { expiresAt: number; data: YouTubeLatestResult }>();

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function extractYouTubeTarget(rawHandleOrUrl?: string): {
  handle: string | null;
  channelId: string | null;
} {
  const defaultHandle = 'ruhan_gaming369';
  if (!rawHandleOrUrl || typeof rawHandleOrUrl !== 'string') {
    return { handle: defaultHandle, channelId: null };
  }
  const trimmed = rawHandleOrUrl.trim();
  const channelIdMatch = trimmed.match(/\b(UC[a-zA-Z0-9_-]{20,30})\b/);
  if (channelIdMatch) {
    return { handle: null, channelId: channelIdMatch[1] };
  }
  const handleMatch = trimmed.match(/@([a-zA-Z0-9._-]{2,60})/);
  if (handleMatch) {
    return { handle: handleMatch[1], channelId: null };
  }
  if (/^[a-zA-Z0-9._-]{2,60}$/.test(trimmed)) {
    return { handle: trimmed, channelId: null };
  }
  return { handle: defaultHandle, channelId: null };
}

app.get('/api/youtube-latest', async (req: Request, res: Response) => {
  const rawQuery =
    typeof req.query.channel === 'string'
      ? req.query.channel
      : typeof req.query.handle === 'string'
      ? req.query.handle
      : undefined;

  const target = extractYouTubeTarget(rawQuery);
  const cacheKey = target.channelId ? `id:${target.channelId}` : `h:${target.handle}`;
  const cached = youtubeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.json(cached.data);
    return;
  }

  try {
    let channelId = target.channelId;
    if (!channelId && target.handle) {
      const safeHandle = encodeURIComponent(target.handle);
      const htmlResp = await fetch(`https://www.youtube.com/@${safeHandle}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; TEPrimeBot/1.0)',
          Accept: 'text/html',
        },
      });
      if (htmlResp.ok) {
        const html = await htmlResp.text();
        const cidMatch =
          html.match(/"channelId":"(UC[a-zA-Z0-9_-]{20,30})"/) ||
          html.match(/channel_id=(UC[a-zA-Z0-9_-]{20,30})/);
        if (cidMatch) {
          channelId = cidMatch[1];
        }
      }
    }

    if (!channelId) {
      channelId = 'UC_01RPspUAA9vCX_euaJDRA';
    }

    const rssResp = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; TEPrimeBot/1.0)',
        },
      }
    );

    if (!rssResp.ok) {
      res.status(502).json({ error: 'YouTube feed load nahi ho paya.' });
      return;
    }

    const xml = await rssResp.text();
    const channelTitleMatch = xml.match(/<author>\s*<name>([^<]+)<\/name>/);
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/);

    if (!entryMatch) {
      res.status(404).json({ error: 'Channel par abhi koi public video nahi mila.' });
      return;
    }

    const entryXml = entryMatch[1];
    const videoIdMatch = entryXml.match(/<yt:videoId>([a-zA-Z0-9_-]{6,20})<\/yt:videoId>/);
    const titleMatch = entryXml.match(/<title>([\s\S]*?)<\/title>/);
    const publishedMatch = entryXml.match(/<published>([^<]+)<\/published>/);

    if (!videoIdMatch) {
      res.status(404).json({ error: 'Latest video ID nahi mila.' });
      return;
    }

    const videoId = videoIdMatch[1];
    const result: YouTubeLatestResult = {
      videoId,
      title: titleMatch ? decodeXmlEntities(titleMatch[1].trim()) : 'Latest Gaming Video',
      channelTitle: channelTitleMatch
        ? decodeXmlEntities(channelTitleMatch[1].trim())
        : 'RG_Ruhan_gaming',
      channelId,
      publishedAt: publishedMatch ? publishedMatch[1].trim() : '',
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0`,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      channelUrl: target.handle
        ? `https://www.youtube.com/@${target.handle}`
        : `https://www.youtube.com/channel/${channelId}`,
    };

    youtubeCache.set(cacheKey, {
      expiresAt: Date.now() + YOUTUBE_CACHE_TTL_MS,
      data: result,
    });

    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'YouTube latest fetch failed';
    res.status(500).json({ error: msg });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TE Prime Gaming server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
