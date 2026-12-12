export type WeaponCategory = 'AR' | 'SMG' | 'Shotgun' | 'Sniper' | 'Pistol';

export interface FFWeapon {
  id: string;
  name: string;
  category: WeaponCategory;
  damage: number;
  range: number;
  fireRate: number;
  reloadSpeed: number;
  recoilControl: number;
  armorPenetration: number;
  magazine: number;
  effectiveRange: string;
  bestAttachments: string[];
  headshotNote: string;
}

export interface WeaponComboGuide {
  id: string;
  title: string;
  modeTag: 'Rush' | 'BR Rank' | 'Sniper' | 'CS One-Tap';
  primaryWeapon: string;
  secondaryWeapon: string;
  pistolSidearm: string;
  whyItWorks: string;
  idealDistance: string;
}

export interface GlooWallTechnique {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Pro' | 'Esports';
  sequence: string[];
  sensitivityTip: string;
  keyMistakeToAvoid: string;
  drillGoal: string;
}

export type TipCategory =
  | 'Headshot'
  | 'Movement'
  | 'Rush & Clutch'
  | 'Survival & Zone'
  | 'Sniper'
  | 'Gloo Wall'
  | 'Solo vs Squad'
  | 'Rank Push'
  | 'Mistake Fix';

export interface CuratedTip {
  id: string;
  category: TipCategory;
  title: string;
  body: string;
  proAction: string;
}

export const FF_WEAPONS: FFWeapon[] = [
  {
    id: 'scar',
    name: 'SCAR',
    category: 'AR',
    damage: 54,
    range: 68,
    fireRate: 61,
    reloadSpeed: 52,
    recoilControl: 76,
    armorPenetration: 35,
    magazine: 30,
    effectiveRange: 'Mid – Long (25–75m)',
    bestAttachments: ['Muzzle Lv3', 'Foregrip Lv3', '2x / 4x Scope', 'Extended Mag'],
    headshotNote: 'Low recoil ki wajah se mid-range smooth drag headshot ke liye sabse reliable AR.',
  },
  {
    id: 'groza',
    name: 'GROZA',
    category: 'AR',
    damage: 61,
    range: 77,
    fireRate: 69,
    reloadSpeed: 48,
    recoilControl: 72,
    armorPenetration: 42,
    magazine: 30,
    effectiveRange: 'Mid – Long (30–85m)',
    bestAttachments: ['Silencer', 'Foregrip Lv3', '4x Scope', 'Extended Mag Lv3'],
    headshotNote: 'Airdrop king — 3-4 bullets burst me Level 3 helmet todne ki power rakhti hai.',
  },
  {
    id: 'ak47',
    name: 'AK47',
    category: 'AR',
    damage: 61,
    range: 72,
    fireRate: 56,
    reloadSpeed: 45,
    recoilControl: 48,
    armorPenetration: 40,
    magazine: 30,
    effectiveRange: 'Mid Range (20–65m)',
    bestAttachments: ['Foregrip Lv3 (Must)', 'Muzzle Lv3', '2x Scope', 'Stock Lv3'],
    headshotNote: 'Pehli 2-3 bullets me straight upward drag se instant red number milta hai; spray lamba mat kheecho.',
  },
  {
    id: 'woodpecker',
    name: 'Woodpecker',
    category: 'AR',
    damage: 85,
    range: 75,
    fireRate: 38,
    reloadSpeed: 50,
    recoilControl: 82,
    armorPenetration: 77,
    magazine: 12,
    effectiveRange: 'Mid – Long (35–90m)',
    bestAttachments: ['Muzzle Lv3', 'Foregrip Lv3', 'Inbuilt 2x/4x', 'Stock Lv3'],
    headshotNote: '77 armor penetration ke saath 1-tap headshot monster — enemy ke chest ke paas white dot rakh kar fast up-drag karo.',
  },
  {
    id: 'mp40',
    name: 'MP40',
    category: 'SMG',
    damage: 48,
    range: 24,
    fireRate: 83,
    reloadSpeed: 48,
    recoilControl: 66,
    armorPenetration: 22,
    magazine: 20,
    effectiveRange: 'Close Range (3–18m)',
    bestAttachments: ['Extended Mag Lv3 (Must)', 'Stock Lv3', 'No Scope Needed'],
    headshotNote: 'Highest SMG fire rate — close range rush me halka C-drag karte hi 3 bullets head lock ho jati hain.',
  },
  {
    id: 'ump',
    name: 'UMP',
    category: 'SMG',
    damage: 50,
    range: 38,
    fireRate: 74,
    reloadSpeed: 59,
    recoilControl: 78,
    armorPenetration: 63,
    magazine: 30,
    effectiveRange: 'Close – Mid (5–30m)',
    bestAttachments: ['Muzzle Lv3', 'Foregrip Lv3', 'Extended Mag', 'Red Dot / 2x'],
    headshotNote: '63% armor penetration ki wajah se CS Rank me Level 3 vest pe bhi MP40 se zyada reliable damage deti hai.',
  },
  {
    id: 'bizon',
    name: 'Bizon',
    category: 'SMG',
    damage: 49,
    range: 34,
    fireRate: 75,
    reloadSpeed: 54,
    recoilControl: 74,
    armorPenetration: 28,
    magazine: 53,
    effectiveRange: 'Close – Mid (5–28m)',
    bestAttachments: ['Muzzle Lv3', 'Foregrip Lv3', '2x Scope'],
    headshotNote: '53 bullet magazine se 1v3 spray clutch bina reload kiye nikal sakte hain.',
  },
  {
    id: 'm1887',
    name: 'M1887',
    category: 'Shotgun',
    damage: 100,
    range: 21,
    fireRate: 40,
    reloadSpeed: 55,
    recoilControl: 62,
    armorPenetration: 54,
    magazine: 2,
    effectiveRange: 'Point Blank (1–12m)',
    bestAttachments: ['No Attachments (Raw One-Tap)'],
    headshotNote: 'Har shot ke baad weapon switch + sprint karo. Fire button 42–45% par J-drag best red number deta hai.',
  },
  {
    id: 'm1014',
    name: 'M1014 (III Chip)',
    category: 'Shotgun',
    damage: 94,
    range: 18,
    fireRate: 44,
    reloadSpeed: 31,
    recoilControl: 60,
    armorPenetration: 32,
    magazine: 6,
    effectiveRange: 'Point Blank (1–10m)',
    bestAttachments: ['Upgrade Chips I–III', 'Stock'],
    headshotNote: '6 shells ke saath close-range room rush aur sit-up gloo fights me spam + 1-tap dono ke liye solid.',
  },
  {
    id: 'trogon',
    name: 'Trogon',
    category: 'Shotgun',
    damage: 92,
    range: 22,
    fireRate: 47,
    reloadSpeed: 46,
    recoilControl: 65,
    armorPenetration: 42,
    magazine: 12,
    effectiveRange: 'Close (2–14m) + Launcher',
    bestAttachments: ['Built-in Burst + Grenade Mode'],
    headshotNote: '3-round burst se close cover break karo aur grenade mode se gloo wall ke peeche damage do.',
  },
  {
    id: 'awm',
    name: 'AWM',
    category: 'Sniper',
    damage: 90,
    range: 91,
    fireRate: 27,
    reloadSpeed: 34,
    recoilControl: 88,
    armorPenetration: 70,
    magazine: 5,
    effectiveRange: 'Long Range (40–150m)',
    bestAttachments: ['Silencer', 'Extended Mag Lv3', 'Inbuilt 8x'],
    headshotNote: 'Single headshot 300+ damage — Double AWM quick-switch practice se 1.2 sec me squad wipe possible hai.',
  },
  {
    id: 'm82b',
    name: 'M82B',
    category: 'Sniper',
    damage: 90,
    range: 90,
    fireRate: 27,
    reloadSpeed: 41,
    recoilControl: 85,
    armorPenetration: 80,
    magazine: 8,
    effectiveRange: 'Long Range + Anti-Gloo',
    bestAttachments: ['Inbuilt Scope (No Muzzle Slot)'],
    headshotNote: 'Gloo Wall ke aar-paar 80% armor penetration + vehicle damage deti hai — tournament sniper choice #1.',
  },
  {
    id: 'desert-eagle',
    name: 'Desert Eagle',
    category: 'Pistol',
    damage: 90,
    range: 74,
    fireRate: 33,
    reloadSpeed: 69,
    recoilControl: 70,
    armorPenetration: 45,
    magazine: 7,
    effectiveRange: 'Close – Mid (8–45m)',
    bestAttachments: ['Muzzle Lv3 (If available)'],
    headshotNote: 'CS Round 1 aur Custom 1v1 king — foot/chest ke side me white aim rakh kar crisp upward flick karo.',
  },
  {
    id: 'm500',
    name: 'M500',
    category: 'Pistol',
    damage: 67,
    range: 76,
    fireRate: 43,
    reloadSpeed: 69,
    recoilControl: 75,
    armorPenetration: 30,
    magazine: 5,
    effectiveRange: 'Mid – Long (20–75m)',
    bestAttachments: ['Built-in 2x Scope'],
    headshotNote: 'CS Round 1 long map (Clock Tower / Mill) par 2x scope ke saath head drag ke liye sabse sasta weapon.',
  },
];

export const WEAPON_COMBOS: WeaponComboGuide[] = [
  {
    id: 'combo-rush',
    title: 'Aggressive Rush Meta',
    modeTag: 'Rush',
    primaryWeapon: 'UMP / MP40',
    secondaryWeapon: 'M1887',
    pistolSidearm: 'Desert Eagle',
    whyItWorks:
      'M1887 se pehla 1-tap burst ya 90+ damage connect karo aur bina reload kiye UMP/MP40 par switch karke enemy finish karo.',
    idealDistance: '1m – 25m Close Quarters',
  },
  {
    id: 'combo-br',
    title: 'BR Rank All-Rounder',
    modeTag: 'BR Rank',
    primaryWeapon: 'SCAR / GROZA',
    secondaryWeapon: 'M1014 (III) / MP40',
    pistolSidearm: 'M500 / Mini Uzi',
    whyItWorks:
      'Long-range third party aur open zone fights SCAR/GROZA handle karti hai, jabki final zone buildings me M1014 squad hold karti hai.',
    idealDistance: 'All Ranges (5m – 90m)',
  },
  {
    id: 'combo-sniper',
    title: 'Tournament Double Sniper',
    modeTag: 'Sniper',
    primaryWeapon: 'AWM',
    secondaryWeapon: 'M82B',
    pistolSidearm: 'G18 / USP-2',
    whyItWorks:
      'AWM se high damage aur M82B se gloo wall penetration — quick weapon switch button use karke zero reload delay rakho.',
    idealDistance: '30m – 120m Cover Fire',
  },
  {
    id: 'combo-cs',
    title: 'CS Custom One-Tap',
    modeTag: 'CS One-Tap',
    primaryWeapon: 'Woodpecker',
    secondaryWeapon: 'M1887',
    pistolSidearm: 'Desert Eagle',
    whyItWorks:
      'Teeno weapons high single-shot headshot lethality dete hain — 1v1 custom rooms aur highlights clips ke liye best combo.',
    idealDistance: '8m – 65m Precision Drag',
  },
];

export const GLOO_WALL_TECHNIQUES: GlooWallTechnique[] = [
  {
    id: 'situp-gloo',
    title: 'Instant Sit-Up Gloo Wall',
    difficulty: 'Pro',
    sequence: ['Fire + Up Drag', 'Drag Down + Crouch', 'Tap Gloo Button', 'Sprint / Switch'],
    sensitivityTip: 'General 185–200 rakho taaki drag down aur screen turn 0.3s me complete ho.',
    keyMistakeToAvoid: 'Fire karte hi khade-khade gloo lagana — isse wall door girta hai aur gap khula rehta hai.',
    drillGoal: 'Complete sequence under 550ms consistently.',
  },
  {
    id: 'double-gloo',
    title: 'Double V-Shape Gloo Lock',
    difficulty: 'Pro',
    sequence: ['Place Left Gloo', 'Micro Flick Right 35°', 'Place Second Gloo', 'Medkit / Reload'],
    sensitivityTip: 'Free Look & General high hone se 35° micro flick bina thumb lift kiye ho jata hai.',
    keyMistakeToAvoid: 'Dono gloo ek hi jagah overlap karna jisse side flank open reh jata hai.',
    drillGoal: 'Zero side angle exposure jab 2 enemies alag angles se rush karein.',
  },
  {
    id: '360-gloo',
    title: '360° Full Cover Gloo Spin',
    difficulty: 'Esports',
    sequence: ['Crouch', 'Hold Gloo + Left/Right Swipe 360°', 'Tap Fire/Gloo Continuously', 'Pop Up'],
    sensitivityTip: '120Hz phones me General 190+ par ek swipe me poora 360° ghumta hai.',
    keyMistakeToAvoid: 'Standing position me spin karna — gloo door banta hai aur walls waste hoti hain.',
    drillGoal: '3 walls me full circle seal jab open zone me knock bachaana ho.',
  },
  {
    id: 'jump-gloo',
    title: 'Jump + Gloo Rush Fake',
    difficulty: 'Beginner',
    sequence: ['Sprint Forward', 'Drop Forward Gloo', 'Jump Right/Left Edge', 'Pre-Aim Head'],
    sensitivityTip: 'Left thumb se Gloo aur Right index/thumb se Jump press karne par speed double hoti hai.',
    keyMistakeToAvoid: 'Seedha gloo ke aage chal kar enemy ke crosshair me aana.',
    drillGoal: 'Enemy ka pre-fire bait karke wide angle se one-tap connect karna.',
  },
];

export const CURATED_TIPS: CuratedTip[] = [
  {
    id: 'tip-hs-1',
    category: 'Headshot',
    title: 'White Crosshair Placement Rule',
    body: 'Enemy par fire karne se pehle white crosshair ko hamesha enemy ke chest ya shoulder ke paas rakho. Agar crosshair zameen par hoga toh drag up karte waqt bullet chest par hi lock ho jayegi.',
    proAction: 'Training ground ke dummy par crosshair hamesha neck height par set karne ki aadat dalo.',
  },
  {
    id: 'tip-hs-2',
    category: 'Headshot',
    title: 'Rotation vs Straight Drag',
    body: 'Jab enemy stationary ho ya seedha aapki taraf daud raha ho toh Straight Up Drag karo. Jab enemy left ya right bhaag raha ho toh U/J shape Rotation Drag use karo.',
    proAction: 'Close range (<10m) me hamesha tez Rotation Drag maaro.',
  },
  {
    id: 'tip-move-1',
    category: 'Movement',
    title: '2-Bullet Weapon Switch Rule',
    body: 'M1887 ya Desert Eagle se 1–2 shot fire karne ke baad kabhi khade mat raho. Turant Quick Weapon Switch + Sprint dabao taaki aapka hitbox move hota rahe.',
    proAction: 'Fire -> Switch -> Sprint ko 0.4s muscle memory banao.',
  },
  {
    id: 'tip-rush-1',
    category: 'Rush & Clutch',
    title: '1v4 Isolating Angles',
    body: '1v4 clutch me kabhi khule me 4 logon ko ek saath peek mat karo. Gloo wall aur corner use karke ek-ek enemy ko 1v1 fight me isolate karo aur knock hote hi position change karo.',
    proAction: 'Har knock ke baad naya angle lo, warna enemy ke teammates pre-fire kar denge.',
  },
  {
    id: 'tip-zone-1',
    category: 'Survival & Zone',
    title: 'Zone Edge vs Center Hold',
    body: 'Zone 1 aur 2 me edge rotation safe hoti hai, lekin Zone 3 ke baad high-ground compound pakadna zaroori hai taaki final zone me open run na karna pade.',
    proAction: 'Zone timer 30 sec bachte hi vehicle ya launchpad se next circle ki edge cross karo.',
  },
  {
    id: 'tip-sniper-1',
    category: 'Sniper',
    title: 'Zero-Delay Double Sniper Switch',
    body: 'Scope-In -> Fire -> Quick Weapon Switch ko ek saath press karne se AWM/M82B ka bolt animation cancel hota hai aur 2nd shot 2x fast fire hota hai.',
    proAction: 'Screen ke center me Pet icon ya Emote button ko chhota karke no-scope reference banao.',
  },
  {
    id: 'tip-gloo-1',
    category: 'Gloo Wall',
    title: 'Fast Gloo Button Position',
    body: 'Apne Gloo Wall button ko left side (left thumb ya left index finger ke neeche) rakho taaki right thumb sirf aim aur drag par focus rahe.',
    proAction: '3-finger ya 4-finger me Left Index par Gloo rakhne se sit-up speed sabse tez hoti hai.',
  },
  {
    id: 'tip-solo-1',
    category: 'Solo vs Squad',
    title: 'Sound Cue & Mini-Map Bait',
    body: 'Solo vs Squad me silenced gun (Rafael / Silencer) ya Tatsuya dash use karke ek squad ko doosri squad ki taraf drag karo aur third-party knocks uthao.',
    proAction: 'Headset me footsteps direction sun kar pehle grenade/flash se entry break karo.',
  },
  {
    id: 'tip-rank-1',
    category: 'Rank Push',
    title: 'Top-10 Guarantee Loot Route',
    body: 'BR Rank Heroic/Grandmaster push ke liye Clock Tower/Peak hot-drop avoid karo; Observatory, Shipyard ya Sentosa me fast loot + upgrade chips lekar Zone 2 me fight lo.',
    proAction: 'Minimum 3 Gloo Walls aur Vest Lv3 ke bina early fight mat lo.',
  },
  {
    id: 'tip-fix-1',
    category: 'Mistake Fix',
    title: 'Over-Drag Recoil Fix',
    body: 'Agar aapki bullets head ke upar hawa me nikal rahi hain, toh aapka General/Red Dot zyada high hai ya drag zyada lamba hai. General 6–8 points kam karo aur drag half-length rakho.',
    proAction: 'Har 10 point change ke baad kam se kam 5 minutes Training Ground me test karo.',
  },
];
