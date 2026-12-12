import { PhoneSpec, formatStorageLabel } from '../data/phones';

export type GameId = 'freefire' | 'bgmi' | 'codm';
export type Playstyle = 'assaulter' | 'balanced' | 'sniper';
export type FreeFireMode = 'rusher' | 'sniper' | 'cs-headshot' | 'br-rank' | 'cs-bodyshot';
export type FingerSetup = '2-finger' | '3-finger' | '4-finger' | '5-finger' | '6-finger';
export type GyroMode = 'always-on' | 'scope-on' | 'off';

export interface SensitivityInput {
  phone: PhoneSpec;
  ramGb: number;
  storageGb: number;
  game: GameId;
  playstyle: Playstyle;
  ffMode?: FreeFireMode;
  fingers: FingerSetup;
  gyro: GyroMode;
}

export interface SensitivityMetric {
  id: string;
  label: string;
  group: 'Camera' | 'ADS' | 'Gyroscope' | 'Scope' | 'Free Look';
  value: number;
  max: number;
}

export interface SensitivityProfile {
  game: GameId;
  ffMode: FreeFireMode;
  ffModeLabel: string;
  gameLabel: string;
  deviceLabel: string;
  ramGb: number;
  storageGb: number;
  graphicsPreset: string;
  fpsTarget: string;
  recommendedDpi: string;
  fireButtonSize?: string;
  headshotRateEstimate: string;
  recoilControlSummary: string;
  headsetAudioTip: string;
  stabilityScore: number;
  tuningNote: string;
  metrics: SensitivityMetric[];
  generatedAt: string;
}

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(val)));

export function getFFModeLabel(mode: FreeFireMode): string {
  switch (mode) {
    case 'sniper':
      return 'Sniper Sensitivity (Quick Switch)';
    case 'cs-headshot':
      return 'CS Custom Only Headshot';
    case 'br-rank':
      return 'BR Rank (Zero Recoil)';
    case 'cs-bodyshot':
      return 'CS Body Shot (Low Recoil)';
    default:
      return 'Pro Rusher Balanced';
  }
}

export function estimateDeviceHeadshotStats(
  phone: PhoneSpec,
  ramGb: number,
  ffMode: FreeFireMode
): {
  headshotPercent: string;
  recoilControl: string;
  headsetTip: string;
} {
  let basePct = 64;
  if (phone.refreshRate >= 144) basePct += 14;
  else if (phone.refreshRate >= 120) basePct += 11;
  else if (phone.refreshRate >= 90) basePct += 6;

  if (phone.touchSampling >= 360) basePct += 6;
  else if (phone.touchSampling >= 240) basePct += 3;

  if (ramGb >= 12) basePct += 4;
  else if (ramGb >= 8) basePct += 3;
  else if (ramGb <= 4) basePct -= 4;

  if (phone.os === 'iOS') basePct += 5;

  if (ffMode === 'cs-headshot') basePct += 6;
  else if (ffMode === 'sniper') basePct += 3;
  else if (ffMode === 'cs-bodyshot') basePct -= 8;

  const low = clamp(basePct - 4, 52, 90);
  const high = clamp(basePct + 5, 62, 96);

  const recoilControl =
    ffMode === 'cs-bodyshot' || ffMode === 'br-rank'
      ? 'Zero-Recoil Lock (96% Stability)'
      : phone.refreshRate >= 120
      ? '92% Micro-Recoil Control'
      : '86% Smooth Recoil';

  const headsetTip =
    phone.os === 'iOS'
      ? 'Headset / Sound: Stereo Earphones + In-Game Sound 85% (Footstep Clear)'
      : phone.tier === 'Flagship'
      ? 'Headset / Sound: Wired Type-C ya Low-Latency Gaming Mode ON (Sound 90%, Mic 75%)'
      : 'Headset / Sound: Wired 3.5mm Earphone best rahega (Bluetooth lag avoid karein)';

  return {
    headshotPercent:
      ffMode === 'cs-bodyshot'
        ? `${low - 10}%–${high - 8}% Head + 95% Body Lock`
        : `${low}%–${high}% Headshot Consistency`,
    recoilControl,
    headsetTip,
  };
}

export function generateSensitivityProfile(input: SensitivityInput): SensitivityProfile {
  const { phone, ramGb, storageGb, game, playstyle, fingers, gyro } = input;
  const ffMode: FreeFireMode = input.ffMode ?? 'rusher';

  const hzFactor =
    phone.refreshRate >= 144
      ? -0.05
      : phone.refreshRate >= 120
      ? -0.02
      : phone.refreshRate >= 90
      ? 0.02
      : 0.06;

  const ramFactor =
    ramGb <= 3 ? 0.09 : ramGb <= 4 ? 0.06 : ramGb <= 6 ? 0.03 : ramGb >= 12 ? -0.03 : 0;

  const storageFactor = storageGb <= 64 ? 0.02 : storageGb >= 256 ? -0.01 : 0;
  const screenFactor = (6.65 - phone.screenInches) * 0.05;
  const styleFactor =
    playstyle === 'assaulter' ? 0.08 : playstyle === 'sniper' ? -0.08 : 0;

  const fingerFactor =
    fingers === '2-finger'
      ? 0.07
      : fingers === '3-finger'
      ? 0.02
      : fingers === '4-finger'
      ? -0.03
      : fingers === '5-finger'
      ? -0.05
      : -0.06;

  const mult = 1 + hzFactor + ramFactor + storageFactor + screenFactor + styleFactor + fingerFactor;
  const gyroMult =
    gyro === 'off'
      ? 0
      : 1 +
        (phone.refreshRate >= 120 ? 0.03 : -0.03) +
        (playstyle === 'assaulter' ? 0.06 : playstyle === 'sniper' ? -0.07 : 0) +
        (fingers === '4-finger' || fingers === '5-finger' || fingers === '6-finger' ? 0.04 : -0.02);

  let graphicsPreset = 'Smooth';
  let fpsTarget = '60 FPS (High)';

  if (phone.tier === 'Flagship' && ramGb >= 8 && storageGb >= 128) {
    graphicsPreset = game === 'freefire' ? 'Ultra + High Res' : 'Smooth / HDR';
    fpsTarget =
      phone.refreshRate >= 120 ? '90–120 FPS (Ultra Extreme)' : '60 FPS (Extreme)';
  } else if (ramGb >= 6 && storageGb >= 128) {
    graphicsPreset = game === 'freefire' ? 'Standard / Ultra' : 'Smooth';
    fpsTarget = phone.refreshRate >= 90 ? '90 FPS (Extreme)' : '60 FPS (Extreme)';
  } else if (ramGb >= 4) {
    graphicsPreset = 'Smooth';
    fpsTarget = storageGb <= 64 ? '40–45 FPS (High)' : '60 FPS (Ultra)';
  } else {
    graphicsPreset = 'Smooth (Shadow Off)';
    fpsTarget = '30–40 FPS (Normal)';
  }

  const recommendedDpi =
    phone.os === 'iOS'
      ? ffMode === 'cs-headshot'
        ? 'Single / 120 Precision'
        : 'Single / 100 Refined'
      : game === 'freefire'
      ? ffMode === 'cs-headshot'
        ? `${clamp(520 + (ramGb >= 8 ? 40 : 0), 450, 620)} DPI (One-Tap)`
        : ffMode === 'cs-bodyshot' || ffMode === 'br-rank'
        ? `${clamp(411 + (ramGb >= 8 ? 20 : 0), 390, 460)} DPI (Zero Recoil)`
        : `${clamp(440 + (playstyle === 'assaulter' ? 60 : 20), 400, 580)} DPI`
      : ramGb >= 8
      ? 'Default / 411–440 DPI'
      : 'Default (No DPI Boost)';

  let metrics: SensitivityMetric[] = [];
  let gameLabel = '';
  let fireButtonSize: string | undefined;

  if (game === 'freefire') {
    gameLabel = 'Free Fire MAX';
    const maxFF = 200;

    // Mode-specific zero-recoil calibration
    let general = clamp(182 * mult, 130, maxFF);
    let redDot = clamp(168 * mult, 115, maxFF);
    let scope2x = clamp(150 * mult, 100, 195);
    let scope4x = clamp(134 * mult, 90, 185);
    let sniper = clamp(102 * mult, 55, 165);
    let freeLook = clamp(142 * mult, 80, 190);
    fireButtonSize = '48% (Balanced)';

    if (ffMode === 'cs-headshot') {
      // CS Custom Only Headshot: Crisp upward drag, tight red dot, zero over-flick recoil
      general = clamp(194 * (1 + hzFactor + ramFactor * 0.5), 165, maxFF);
      redDot = clamp(186 * (1 + hzFactor + ramFactor * 0.5), 155, maxFF);
      scope2x = clamp(166 * (1 + hzFactor), 130, 192);
      scope4x = clamp(144 * (1 + hzFactor), 115, 180);
      sniper = clamp(108 * (1 + hzFactor), 75, 150);
      freeLook = clamp(155 * mult, 110, 190);
      fireButtonSize = '42% (CS Only Headshot)';
    } else if (ffMode === 'sniper') {
      // Sniper Sensitivity: Quick-switch AWM / M82B steady scope without jitter
      general = clamp(176 * mult, 140, 196);
      redDot = clamp(160 * mult, 125, 188);
      scope2x = clamp(138 * mult, 105, 175);
      scope4x = clamp(122 * mult, 95, 165);
      sniper = clamp(90 * (1 + hzFactor), 65, 125);
      freeLook = clamp(135 * mult, 95, 180);
      fireButtonSize = '52% (Quick Sniper)';
    } else if (ffMode === 'br-rank') {
      // BR Rank Sensitivity: Balanced drag + ultra-stable 2x/4x spray so bullets don't recoil
      general = clamp(184 * mult, 150, 198);
      redDot = clamp(170 * mult, 138, 192);
      scope2x = clamp(146 * (1 + hzFactor), 118, 178);
      scope4x = clamp(126 * (1 + hzFactor), 102, 164);
      sniper = clamp(96 * mult, 70, 138);
      freeLook = clamp(148 * mult, 100, 185);
      fireButtonSize = '46% (BR Zero Recoil)';
    } else if (ffMode === 'cs-bodyshot') {
      // CS Body Shot Sensitivity: Controlled lower Red Dot & General so aim sticks to chest/body with minimal recoil
      general = clamp(168 * (1 + hzFactor), 138, 185);
      redDot = clamp(148 * (1 + hzFactor), 118, 172);
      scope2x = clamp(132 * (1 + hzFactor), 105, 162);
      scope4x = clamp(114 * (1 + hzFactor), 90, 148);
      sniper = clamp(88 * mult, 60, 125);
      freeLook = clamp(130 * mult, 90, 175);
      fireButtonSize = '50% (CS Body Lock)';
    } else {
      // Pro Rusher
      general = clamp(190 * mult, 155, maxFF);
      redDot = clamp(178 * mult, 145, maxFF);
      scope2x = clamp(156 * mult, 120, 190);
      scope4x = clamp(138 * mult, 105, 180);
      sniper = clamp(104 * mult, 70, 150);
      freeLook = clamp(150 * mult, 100, 190);
      fireButtonSize = '44% (Fast Rusher)';
    }

    metrics = [
      { id: 'ff-general', label: 'General', group: 'Camera', value: general, max: maxFF },
      { id: 'ff-red-dot', label: 'Red Dot', group: 'Scope', value: redDot, max: maxFF },
      { id: 'ff-2x', label: '2x Scope', group: 'Scope', value: scope2x, max: maxFF },
      { id: 'ff-4x', label: '4x Scope', group: 'Scope', value: scope4x, max: maxFF },
      { id: 'ff-sniper', label: 'Sniper Scope', group: 'Scope', value: sniper, max: maxFF },
      { id: 'ff-freelook', label: 'Free Look', group: 'Free Look', value: freeLook, max: maxFF },
    ];
  } else if (game === 'bgmi') {
    gameLabel = 'BGMI / PUBG Mobile';
    const maxCam = 300;
    const maxGyro = 400;

    metrics = [
      {
        id: 'bgmi-cam-tpp',
        label: 'TPP No Scope (Camera)',
        group: 'Camera',
        value: clamp(118 * mult, 75, maxCam),
        max: maxCam,
      },
      {
        id: 'bgmi-cam-rd',
        label: 'Red Dot / Holo (Camera)',
        group: 'Camera',
        value: clamp(58 * mult, 32, 140),
        max: maxCam,
      },
      {
        id: 'bgmi-ads-tpp',
        label: 'TPP No Scope (ADS)',
        group: 'ADS',
        value: clamp(112 * mult, 70, maxCam),
        max: maxCam,
      },
      {
        id: 'bgmi-ads-rd',
        label: 'Red Dot / Holo (ADS)',
        group: 'ADS',
        value: clamp(54 * mult, 30, 140),
        max: maxCam,
      },
      {
        id: 'bgmi-ads-3x',
        label: '3x Scope (ADS)',
        group: 'ADS',
        value: clamp(32 * mult, 18, 90),
        max: maxCam,
      },
      {
        id: 'bgmi-ads-4x',
        label: '4x Scope (ADS)',
        group: 'ADS',
        value: clamp(24 * mult, 14, 75),
        max: maxCam,
      },
      {
        id: 'bgmi-gyro-tpp',
        label: 'TPP No Scope (Gyro)',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(315 * gyroMult, 180, maxGyro),
        max: maxGyro,
      },
      {
        id: 'bgmi-gyro-rd',
        label: 'Red Dot (Gyro)',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(295 * gyroMult, 160, maxGyro),
        max: maxGyro,
      },
      {
        id: 'bgmi-gyro-3x',
        label: '3x Scope (Gyro)',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(235 * gyroMult, 130, maxGyro),
        max: maxGyro,
      },
      {
        id: 'bgmi-gyro-4x',
        label: '4x Scope (Gyro)',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(195 * gyroMult, 110, maxGyro),
        max: maxGyro,
      },
      {
        id: 'bgmi-gyro-6x',
        label: '6x Scope (Gyro)',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(115 * gyroMult, 65, 250),
        max: maxGyro,
      },
    ];
  } else {
    gameLabel = 'COD Mobile';
    const maxCod = 300;
    metrics = [
      {
        id: 'cod-std',
        label: 'Standard Sensitivity',
        group: 'Camera',
        value: clamp(115 * mult, 60, maxCod),
        max: maxCod,
      },
      {
        id: 'cod-ads',
        label: 'ADS Sensitivity',
        group: 'ADS',
        value: clamp(135 * mult, 75, maxCod),
        max: maxCod,
      },
      {
        id: 'cod-tac',
        label: 'Tactical Scope',
        group: 'Scope',
        value: clamp(105 * mult, 55, maxCod),
        max: maxCod,
      },
      {
        id: 'cod-sniper',
        label: 'Sniper Scope',
        group: 'Scope',
        value: clamp((playstyle === 'sniper' ? 76 : 88) * mult, 40, 220),
        max: maxCod,
      },
      {
        id: 'cod-gyro-std',
        label: 'Gyro Standard',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(120 * gyroMult, 50, maxCod),
        max: maxCod,
      },
      {
        id: 'cod-gyro-ads',
        label: 'Gyro ADS',
        group: 'Gyroscope',
        value: gyro === 'off' ? 0 : clamp(105 * gyroMult, 45, maxCod),
        max: maxCod,
      },
    ];
  }

  const stabilityScore = clamp(
    86 +
      (phone.refreshRate >= 120 ? 7 : phone.refreshRate >= 90 ? 4 : 0) +
      (ramGb >= 8 ? 4 : ramGb >= 6 ? 2 : -3) +
      (storageGb >= 128 ? 2 : -2),
    74,
    99
  );

  const stats = estimateDeviceHeadshotStats(phone, ramGb, ffMode);
  const modeLabel = getFFModeLabel(ffMode);

  const recoilNote =
    ffMode === 'cs-bodyshot'
      ? 'CS Body Shot mode me Red Dot aur General controlled rakhe gaye hain taaki SMG/AR spray par bilkul recoil na ho.'
      : ffMode === 'br-rank'
      ? 'BR Rank mode me 2x/4x zero-recoil spray ke liye tuned hai — 6-8 bullets ke burst me fire karein.'
      : ffMode === 'cs-headshot'
      ? 'CS Custom Only Headshot me Fire button ko 42% par rakhein aur seedha upar drag karein — bullet head par lock hogi.'
      : ffMode === 'sniper'
      ? 'Sniper Scope steady rakha gaya hai taaki AWM/M82B quick switch me aim na hile.'
      : `${ramGb} GB RAM aur ${phone.refreshRate}Hz screen par fast drag + low recoil tuned hai.`;

  return {
    game,
    ffMode,
    ffModeLabel: modeLabel,
    gameLabel,
    deviceLabel: `${phone.brand} ${phone.model}`,
    ramGb,
    storageGb,
    graphicsPreset,
    fpsTarget,
    recommendedDpi,
    fireButtonSize,
    headshotRateEstimate: stats.headshotPercent,
    recoilControlSummary: stats.recoilControl,
    headsetAudioTip: stats.headsetTip,
    stabilityScore,
    tuningNote: recoilNote,
    metrics,
    generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function formatProfileForCopy(profile: SensitivityProfile): string {
  const lines = [
    `TE Prime Gaming — Sensitivity Settings`,
    `Game: ${profile.gameLabel} (${profile.ffModeLabel})`,
    `Device: ${profile.deviceLabel} (${profile.ramGb} GB RAM / ${formatStorageLabel(profile.storageGb)})`,
    `Headshot & Recoil: ${profile.headshotRateEstimate} | ${profile.recoilControlSummary}`,
    `Graphics: ${profile.graphicsPreset} | FPS: ${profile.fpsTarget}`,
    `DPI / Pointer: ${profile.recommendedDpi}`,
  ];

  if (profile.fireButtonSize) {
    lines.push(`Fire Button Size: ${profile.fireButtonSize}`);
  }

  lines.push('', '--- Sensitivity Values ---');
  for (const m of profile.metrics) {
    lines.push(`${m.label}: ${m.value}`);
  }

  return lines.join('\n');
}
