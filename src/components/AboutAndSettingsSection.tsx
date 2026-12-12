import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Globe,
  Info,
  Mail,
  Palette,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { GameId } from '../utils/sensitivityEngine';

export type AppThemeMode = 'amber' | 'red-neon';
export type AppLanguageMode = 'hinglish' | 'english' | 'hindi';

interface AboutAndSettingsSectionProps {
  activeGame: GameId;
  activeTheme: AppThemeMode;
  activeLanguage: AppLanguageMode;
  onChangeTheme: (theme: AppThemeMode) => void;
  onChangeLanguage: (lang: AppLanguageMode) => void;
  onChangeDefaultGame: (game: GameId) => void;
  onResetLocalCaches: () => void;
}

export const AboutAndSettingsSection: React.FC<AboutAndSettingsSectionProps> = ({
  activeGame,
  activeTheme,
  activeLanguage,
  onChangeTheme,
  onChangeLanguage,
  onChangeDefaultGame,
  onResetLocalCaches,
}) => {
  const [compactSliders, setCompactSliders] = useState<boolean>(() => {
    try {
      return localStorage.getItem('te_prime_compact_ui') === 'true';
    } catch {
      return false;
    }
  });
  const [confirmCleared, setConfirmCleared] = useState(false);

  const toggleCompactMode = () => {
    const next = !compactSliders;
    setCompactSliders(next);
    try {
      localStorage.setItem('te_prime_compact_ui', String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleClearCaches = () => {
    onResetLocalCaches();
    setConfirmCleared(true);
    setTimeout(() => setConfirmCleared(false), 2400);
  };

  return (
    <section
      id="about-settings"
      className="bg-[#121722] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-amber-400" />
            <span>About, Theme &amp; App Settings</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Theme (Prime Amber / Red Neon), Language mode, App version aur privacy/terms dekhein.
          </p>
        </div>
        <span className="text-xs font-mono-tabular text-slate-400">
          TE Prime Gaming (Nick: Tool Fire RG) · v4.0
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Preferences Panel */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Toolbox Preferences</span>
          </div>

          {/* Theme Switcher */}
          <div className="space-y-2">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-400" />
              <span>Accent Theme</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeTheme('amber')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  activeTheme === 'amber'
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                Prime Amber Gold
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('red-neon')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  activeTheme === 'red-neon'
                    ? 'bg-[#FF3038] text-white border-[#FF3038]'
                    : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                Red Neon Esports
              </button>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>Interface Language</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'hinglish', label: 'Hinglish' },
                  { id: 'english', label: 'English' },
                  { id: 'hindi', label: 'हिन्दी' },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onChangeLanguage(lang.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    activeLanguage === lang.id
                      ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                      : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Game Profile */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="text-xs text-slate-400">Active Game Profile</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'freefire', label: 'Free Fire MAX' },
                  { id: 'bgmi', label: 'BGMI / PUBG' },
                  { id: 'codm', label: 'COD Mobile' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onChangeDefaultGame(g.id)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    activeGame === g.id
                      ? 'bg-amber-500 text-slate-950 font-semibold border-amber-500'
                      : 'bg-[#121722] text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
            <div>
              <div className="text-xs font-medium text-white">Practice Drill Hints</div>
              <div className="text-[11px] text-slate-400">
                Save local aim best scores &amp; training progress on this device
              </div>
            </div>
            <button
              type="button"
              onClick={toggleCompactMode}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                compactSliders
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              }`}
            >
              {compactSliders ? 'Enabled (Pro)' : 'Enabled (Standard)'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
            <div>
              <div className="text-xs font-medium text-white">Reset Local Practice &amp; Stats</div>
              <div className="text-[11px] text-slate-400">
                Clears saved local match logs, event notes, and drill checklist
              </div>
            </div>
            <button
              type="button"
              onClick={handleClearCaches}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#182030] hover:bg-rose-500/20 hover:text-rose-200 hover:border-rose-500/40 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {confirmCleared ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Local Data Cleared</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Clear Local Data</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* About, Privacy, Terms & Contact Panel */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-[#0B0E14] border border-slate-800 space-y-4">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-400" />
            <span>About TE Prime Gaming</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            TE Prime Gaming ek all-in-one esports companion toolbox hai jahan aap smartphone RAM/Hz sensitivity presets, 2–6 finger HUD layouts, Bermuda zone map strategy, Weapons &amp; Gloo Wall drills, FFIC/FFWS/FFMAI Esports Roadmap, TE Prime AI Coach, KD/Rank calculators aur custom tournaments manage kar sakte hain.
          </p>

          <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-400 leading-relaxed">
              Play Fair · Practice Smart: Not affiliated with Garena or Free Fire. Zero cheats, scripts, injectors, or game-file modifications — adjust every sensitivity and HUD manually inside your game.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
              <div className="text-white font-semibold flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Privacy &amp; Terms</span>
              </div>
              <p className="text-slate-400">
                Practice scores aur notes aapke browser/device par local save hote hain; VIP &amp; Tournaments sirf verified Firebase auth par chalte hain.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#121722] border border-slate-800 space-y-1">
              <div className="text-white font-semibold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>Developer &amp; Admin Contact</span>
              </div>
              <p className="text-slate-300 font-mono-tabular">mjulfaqquar@gmail.com</p>
              <p className="text-slate-400">Version 4.0 · Feedback &amp; Custom Room Support</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
