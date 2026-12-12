import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

interface AiCoachSectionProps {
  deviceLabel: string;
  ramGb: number;
  storageGb: number;
  fingers: string;
  playstyle: string;
  game: string;
  onCopyText: (text: string, label?: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  'Mere phone ke hisaab se best One-Tap Headshot sensitivity & Fire Button size batao',
  'FFIC aur FFWS esports qualify karne ke liye stage-by-stage roadmap do',
  'Sit-Up Gloo Wall 0.5 sec me kaise lagayein aur 4-Finger HUD best kaise rakhein?',
  'CS Rank ke liye best Aggressive Rusher Character + Pet + Gun combo suggest karo',
];

export const AiCoachSection: React.FC<AiCoachSectionProps> = ({
  deviceLabel,
  ramGb,
  storageGb,
  fingers,
  playstyle,
  game,
  onCopyText,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      text: `Namaste Champion! Main hoon TE Prime AI Coach.\n\nAapka active setup detected hai: ${deviceLabel} (${ramGb}GB RAM · ${fingers}). Mujhse sensitivity tuning, headshot drag, Gloo Wall drills, character combos, ya FFIC / FFWS / FFMAI Esports roadmap ke baare me kuch bhi poochho!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: messages
            .filter((m) => m.id !== 'welcome-msg')
            .map((m) => ({ role: m.role, text: m.text })),
          context: {
            phone: deviceLabel,
            ramGb,
            storageGb,
            fingers,
            playstyle,
            game,
          },
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'AI Coach response nahi mila. Dobara try karein.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'AI Coach se connect nahi ho paya. Kripya dubara try karein.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleResetChat = () => {
    setErrorMsg(null);
    setMessages([
      {
        id: 'welcome-msg',
        role: 'model',
        text: `Fresh coaching session ready! Active device: ${deviceLabel} (${ramGb}GB RAM · ${fingers}). Apna sawal likho ya neeche quick prompt tap karo.`,
      },
    ]);
  };

  return (
    <section className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Bot className="w-6 h-6 text-amber-400" />
            <span>TE Prime AI Coach</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Aapke device ({deviceLabel} · {ramGb}GB) aur playstyle ke hisaab se live personal gaming &amp; esports coach.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Quick Coach Prompts */}
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick Coach Prompts (Tap to Ask)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(q)}
              className="text-left px-3.5 py-2.5 rounded-xl bg-[#0B0E14] hover:border-amber-500/60 border border-slate-800 text-xs text-slate-200 transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <div className="bg-[#0B0E14] border border-slate-800 rounded-xl p-4 sm:p-5 h-[400px] overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isModel = msg.role === 'model';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isModel ? '' : 'flex-row-reverse'}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isModel
                    ? 'bg-amber-500/15 border border-amber-500/40 text-amber-400'
                    : 'bg-slate-800 border border-slate-700 text-slate-200'
                }`}
              >
                {isModel ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[84%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  isModel
                    ? 'bg-[#121722] border border-slate-800 text-slate-200'
                    : 'bg-amber-500 text-slate-950 font-medium'
                }`}
              >
                {msg.text}
                {isModel && msg.id !== 'welcome-msg' && (
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onCopyText(msg.text, 'AI Coach Advice');
                        setCopiedId(msg.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Reply</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2.5 text-xs text-amber-400 font-mono-tabular">
            <Bot className="w-4 h-4 animate-pulse" />
            <span>TE Prime AI Coach strategy taiyaar kar raha hai...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Sensitivity, One-Tap, Gloo Wall, ya Esports FFIC/FFWS sawal poochho..."
          className="flex-1 h-12 px-4 rounded-xl bg-[#0B0E14] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="min-h-[48px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <Send className="w-4 h-4" />
          <span>Ask AI Coach</span>
        </button>
      </form>

      <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>Fair Play AI Coach: Sirf legitimate skill drills, sensitivity guides aur official esports tips.</span>
      </div>
    </section>
  );
};
