import { PhoneBrand, PhoneSpec } from './phones';
import { FingerSetup, FreeFireMode, GameId, Playstyle } from '../utils/sensitivityEngine';

export interface ProLibraryPreset {
  id: string;
  title: string;
  playerStyleTag: string;
  deviceTierLabel: string;
  targetBrands: string;
  recommendedRam: string;
  game: GameId;
  playstyle: Playstyle;
  ffMode: FreeFireMode;
  fingers: FingerSetup;
  values: {
    general: number;
    redDot: number;
    scope2x: number;
    scope4x: number;
    sniper: number;
    freeLook: number;
    fireButton: string;
  };
  notes: string;
}

export const PRO_SENSITIVITY_LIBRARY: ProLibraryPreset[] = [
  {
    id: 'lib-ff-onetap-ios',
    title: 'iOS One-Tap CS King',
    playerStyleTag: 'One-Tap Headshot',
    deviceTierLabel: 'Flagship / iOS 60–120Hz',
    targetBrands: 'Apple iPhone 11–16 Pro Max',
    recommendedRam: '4–8 GB',
    game: 'freefire',
    playstyle: 'assaulter',
    ffMode: 'cs-headshot',
    fingers: '3-finger',
    values: {
      general: 184,
      redDot: 176,
      scope2x: 158,
      scope4x: 142,
      sniper: 86,
      freeLook: 164,
      fireButton: '44%',
    },
    notes: 'Desert Eagle aur M1887 ke liye ultra-crisp J-drag snap bina screen shake ke.',
  },
  {
    id: 'lib-ff-rusher-120',
    title: '120Hz Android Red-Number Rusher',
    playerStyleTag: 'Aggressive Rusher',
    deviceTierLabel: '120Hz–165Hz Gaming',
    targetBrands: 'iQOO · OnePlus · ASUS ROG · RedMagic · POCO F',
    recommendedRam: '8–24 GB',
    game: 'freefire',
    playstyle: 'assaulter',
    ffMode: 'rusher',
    fingers: '4-finger',
    values: {
      general: 192,
      redDot: 185,
      scope2x: 165,
      scope4x: 148,
      sniper: 94,
      freeLook: 172,
      fireButton: '42%',
    },
    notes: 'MP40, M1887 aur fast sit-up gloo wall rushers ke liye lightning rotation drag.',
  },
  {
    id: 'lib-ff-lowram-boost',
    title: '2GB–4GB Smooth Headshot Tune',
    playerStyleTag: 'Low-End Smooth',
    deviceTierLabel: 'Budget 60Hz Devices',
    targetBrands: 'Redmi · Tecno · Itel · Infinix · Lava · Jio',
    recommendedRam: '2–4 GB',
    game: 'freefire',
    playstyle: 'assaulter',
    ffMode: 'cs-headshot',
    fingers: '2-finger',
    values: {
      general: 198,
      redDot: 190,
      scope2x: 172,
      scope4x: 156,
      sniper: 102,
      freeLook: 180,
      fireButton: '49%',
    },
    notes: 'Kam touch-sampling wale budget phones par lag-free upar drag karne ke liye maximum response.',
  },
  {
    id: 'lib-ff-sniper-awm',
    title: 'Double Sniper Zero-Shake',
    playerStyleTag: 'AWM / M82B Sniper',
    deviceTierLabel: 'All 60Hz–144Hz Phones',
    targetBrands: 'Samsung · Vivo · Realme · Motorola · Nothing',
    recommendedRam: '6–16 GB',
    game: 'freefire',
    playstyle: 'sniper',
    ffMode: 'sniper',
    fingers: '4-finger',
    values: {
      general: 162,
      redDot: 154,
      scope2x: 132,
      scope4x: 112,
      sniper: 72,
      freeLook: 148,
      fireButton: '45%',
    },
    notes: 'Quick-switch double AWM aur M82B flick shots ke liye steady sniper scope control.',
  },
  {
    id: 'lib-ff-br-norecoil',
    title: 'BR Rank Zero-Recoil Spray',
    playerStyleTag: 'Squad IGL & AR Beam',
    deviceTierLabel: 'Midrange / Flagship',
    targetBrands: 'OnePlus · Realme · OPPO · Xiaomi · Pixel',
    recommendedRam: '6–16 GB',
    game: 'freefire',
    playstyle: 'balanced',
    ffMode: 'br-rank',
    fingers: '3-finger',
    values: {
      general: 176,
      redDot: 166,
      scope2x: 145,
      scope4x: 126,
      sniper: 78,
      freeLook: 156,
      fireButton: '46%',
    },
    notes: 'SCAR, M4A1 aur Groza se long-range stable beam bina over-drag kiye.',
  },
  {
    id: 'lib-bgmi-cqc',
    title: 'BGMI 90/120 FPS Zero-Recoil Gyro',
    playerStyleTag: 'CQC Assaulter',
    deviceTierLabel: '90Hz–144Hz Android & iOS',
    targetBrands: 'iQOO · OnePlus · Samsung S · iPhone Pro',
    recommendedRam: '8–24 GB',
    game: 'bgmi',
    playstyle: 'assaulter',
    ffMode: 'rusher',
    fingers: '4-finger',
    values: {
      general: 135,
      redDot: 62,
      scope2x: 42,
      scope4x: 26,
      sniper: 14,
      freeLook: 120,
      fireButton: '44%',
    },
    notes: 'M416 4x/Red-Dot laser spray aur fast TDM close-combat jiggle ke liye.',
  },
  {
    id: 'lib-codm-mp',
    title: 'CODM Ranked MP Quickscope',
    playerStyleTag: 'Aggressive SMG/Sniper',
    deviceTierLabel: 'Midrange & Gaming Phones',
    targetBrands: 'ASUS ROG · POCO · Nubia RedMagic · Sony',
    recommendedRam: '8–24 GB',
    game: 'codm',
    playstyle: 'sniper',
    ffMode: 'sniper',
    fingers: '4-finger',
    values: {
      general: 112,
      redDot: 124,
      scope2x: 92,
      scope4x: 68,
      sniper: 56,
      freeLook: 118,
      fireButton: '43%',
    },
    notes: 'DLQ/Locus quickscope aur fast slide-cancel SMG rushes ke liye tuned.',
  },
];

export type FinderBudget = 'all' | 'under-12k' | '12k-25k' | '25k-50k' | '50k-plus';
export type FinderPriority = 'headshot' | 'battery' | 'esports' | 'compact';

export interface FinderPhoneEvaluation {
  phone: PhoneSpec;
  budgetBand: Exclude<FinderBudget, 'all'>;
  budgetLabel: string;
  gamingScore: number;
  highlight: string;
}

export function evaluatePhoneForFinder(phone: PhoneSpec): FinderPhoneEvaluation {
  let budgetBand: Exclude<FinderBudget, 'all'> = '12k-25k';
  let budgetLabel = '₹12k – ₹25k';

  if (phone.tier === 'Budget') {
    budgetBand = 'under-12k';
    budgetLabel = 'Under ₹12,000';
  } else if (phone.tier === 'Flagship') {
    const isUltra =
      phone.brand === 'Apple' ||
      phone.brand === 'ASUS' ||
      phone.brand === 'Vertu' ||
      phone.brand === 'Sony' ||
      phone.model.includes('Ultra') ||
      phone.model.includes('Pro') ||
      phone.model.includes('Fold') ||
      phone.defaultRam >= 16;
    budgetBand = isUltra ? '50k-plus' : '25k-50k';
    budgetLabel = isUltra ? '₹50,000+' : '₹25k – ₹50k';
  } else {
    budgetBand = phone.refreshRate >= 120 && phone.defaultRam >= 8 ? '12k-25k' : 'under-12k';
    budgetLabel = budgetBand === '12k-25k' ? '₹12k – ₹25k' : 'Under ₹12,000';
  }

  let score = 68;
  if (phone.refreshRate >= 144) score += 16;
  else if (phone.refreshRate >= 120) score += 12;
  else if (phone.refreshRate >= 90) score += 7;

  if (phone.touchSampling >= 480) score += 9;
  else if (phone.touchSampling >= 300) score += 6;
  else if (phone.touchSampling >= 240) score += 3;

  if (phone.defaultRam >= 12) score += 5;
  else if (phone.defaultRam >= 8) score += 3;
  else if (phone.defaultRam <= 4) score -= 4;

  if (phone.os === 'iOS') score += 5;

  const clampedScore = Math.min(99, Math.max(60, score));

  const highlight =
    phone.refreshRate >= 144
      ? `${phone.refreshRate}Hz Esports Panel + ${phone.touchSampling}Hz Ultra Touch`
      : phone.os === 'iOS'
      ? `Stable ${phone.chipset} Frame Pacing · Smooth Drag`
      : `${phone.refreshRate}Hz Smooth · ${phone.chipset}`;

  return {
    phone,
    budgetBand,
    budgetLabel,
    gamingScore: clampedScore,
    highlight,
  };
}

export const POPULAR_FINDER_BRANDS: PhoneBrand[] = [
  'All',
  'Apple',
  'iQOO',
  'OnePlus',
  'Samsung',
  'POCO',
  'Redmi',
  'Realme',
  'Vivo',
  'ASUS',
  'ZTE / Nubia',
  'Infinix',
  'Tecno',
  'Motorola',
  'Nothing',
];
