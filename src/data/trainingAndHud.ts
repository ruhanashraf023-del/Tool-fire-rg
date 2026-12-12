import { FingerSetup } from '../utils/sensitivityEngine';

export interface DragTechnique {
  id: string;
  name: string;
  range: string;
  bestWeapons: string;
  crosshairStart: string;
  swipeShape: 'straight' | 'j-drag' | 'u-rotation';
  speedTip: string;
  steps: string[];
  mistakeToAvoid: string;
}

export const DRAG_TECHNIQUES: DragTechnique[] = [
  {
    id: 'j-drag',
    name: 'J-Shape One-Tap Drag',
    range: 'Close to Mid Range (5m - 18m)',
    bestWeapons: 'Desert Eagle · M1887 · Woodpecker · AC80',
    crosshairStart: 'Enemy ke right ya left shoulder ke paas white aim rakhein, chest par chipkane ke bajay halka side space chhodein.',
    swipeShape: 'j-drag',
    speedTip: 'Fire button ko pehle halka neeche-right pull karein aur turant bina ruke upar head ki taraf J-curve mein kheenche.',
    steps: [
      'Enemy ki movement direction notice karein (agar right bhaag raha hai to J-curve right side se uthayein).',
      'Fire button ko 30% neeche-side dip dekar 120ms ke andar upar swipe karein.',
      'Goli nikalte hi crouch ya quick weapon switch karein taaki recoil lock reset ho jaye.',
    ],
    mistakeToAvoid: 'Fire button ko center screen ke upar tak mat ghasitein — short aur snappy drag zyada consistent one-tap deta hai.',
  },
  {
    id: 'straight-drag',
    name: 'Straight Vertical Lock Drag',
    range: 'Mid to Long Range (15m - 45m)',
    bestWeapons: 'MP40 · UMP · SCAR · M4A1 · Groza',
    crosshairStart: 'White aim ko seedha enemy ke neck/upper-chest ke neeche rakhein jab tak aim red na ho.',
    swipeShape: 'straight',
    speedTip: 'Medium-smooth vertical speed se seedha upar 12 o’clock direction mein swipe karein — jhatka na maarein.',
    steps: [
      'Aim red hote hi fire press karein aur lagatar smooth pressure se upar drag karein.',
      'Har 6–8 bullets ke baad finger release karein taaki bullet spread / recoil control mein rahe.',
      'Long range mein 2x/4x scope kholkar chhota vertical drag karein.',
    ],
    mistakeToAvoid: 'Red dot lock hone par agar drag ruk gaya to bullets sirf body par lagengi; smooth follow-through zaroori hai.',
  },
  {
    id: 'rotation-drag',
    name: 'U-Rotation Jump Drag',
    range: 'Ultra Close Range (1m - 7m)',
    bestWeapons: 'M1887 · M1014 · MP5 · MAC10',
    crosshairStart: 'Enemy ke pairo ke paas ya side mein white crosshair rakhein aur move karte waqt drag karein.',
    swipeShape: 'u-rotation',
    speedTip: 'Fire button ko enemy ki side direction mein U-arc banate hue tezi se upar ghumayein.',
    steps: [
      'Close combat mein agar enemy left/right dodge kare to fire button ko neeche se half-circle (U-shape) ghumakar head par le jayein.',
      'General sensitivity 175+ aur Fire button size 42%–48% par rotation drag sabse fast kaam karta hai.',
      'Shot ke turant baad Gloo Wall button par thumb shift karein.',
    ],
    mistakeToAvoid: 'Body ke upar chipka hua aim rotation drag ko slow kar deta hai — hamesha white aim se start karein.',
  },
];

export interface DailyChallengeItem {
  id: string;
  title: string;
  mode: string;
  target: string;
  duration: string;
  tip: string;
}

export const DAILY_HEADSHOT_CHALLENGES: DailyChallengeItem[] = [
  {
    id: 'drill-deagle-50',
    title: '50 Desert Eagle One-Tap Headshots',
    mode: 'Training Ground / Lone Wolf',
    target: '50 Headshots',
    duration: '12 mins',
    tip: 'Har shot ke baad weapon switch karein aur J-drag angle ko adjust karein.',
  },
  {
    id: 'drill-ump-burst',
    title: '40 UMP / MP40 Red-Number Bursts',
    mode: 'Training Target Zone',
    target: '40 Red Bursts',
    duration: '10 mins',
    tip: '3–5 goli ke burst mein straight drag karein taaki recoil zero rahe.',
  },
  {
    id: 'drill-cs-gloo',
    title: '25 Sit-Up Gloo Wall + Headshot Combo',
    mode: 'CS Custom / Practice',
    target: '25 Combos',
    duration: '10 mins',
    tip: '1 shot fire -> crouch -> gloo wall deploy -> sprint reset 1.2 sec mein complete karein.',
  },
  {
    id: 'drill-sniper-switch',
    title: '30 Double Sniper Quick-Switch Hits',
    mode: 'Training / CS',
    target: '30 Switch Hits',
    duration: '8 mins',
    tip: 'Fire karte hi 0.2s mein Quick Weapon Switch dabakar second sniper reload skip karein.',
  },
];

export interface HudControlNode {
  id: string;
  label: string;
  x: number; // percentage from left (0-100)
  y: number; // percentage from top (0-100)
  size: number; // relative size %
  finger:
    | 'Left Thumb'
    | 'Right Thumb'
    | 'Left Index'
    | 'Right Index'
    | 'Left Middle'
    | 'Right Middle';
}

export interface HudLayoutGuide {
  id: FingerSetup;
  title: string;
  subtitle: string;
  difficulty: string;
  bestFor: string;
  fireButtonSize: string;
  ergonomicsNote: string;
  strengths: string[];
  controls: HudControlNode[];
}

export const HUD_LAYOUT_GALLERY: HudLayoutGuide[] = [
  {
    id: '2-finger',
    title: '2-Finger Classic Thumb',
    subtitle: 'Natural Grip · Fast Learning Curve',
    difficulty: 'Beginner Friendly',
    bestFor: '6.0"–6.5" Phones · Casual BR & Simple One-Tap',
    fireButtonSize: '48% – 54%',
    ergonomicsNote: 'Dono thumbs se gameplay hota hai; screen hold stable rehta hai aur lambi gaming mein haath kam thakte hain.',
    strengths: [
      'Phone par grip sabse mazboot rehti hai, travel ya bade screen par bhi aasaan.',
      'Joystick movement aur fire button ke beech thumb distance kam rakhein.',
      'Quick Weapon Switch ko right thumb ke thoda upar rakhein taaki one-tap ke baad speed mile.',
    ],
    controls: [
      { id: 'joy', label: 'Move', x: 16, y: 72, size: 16, finger: 'Left Thumb' },
      { id: 'bag', label: 'Bag', x: 10, y: 42, size: 9, finger: 'Left Thumb' },
      { id: 'gloo', label: 'Gloo', x: 24, y: 54, size: 11, finger: 'Left Thumb' },
      { id: 'fire', label: 'Fire', x: 82, y: 72, size: 16, finger: 'Right Thumb' },
      { id: 'jump', label: 'Jump', x: 88, y: 48, size: 10, finger: 'Right Thumb' },
      { id: 'crouch', label: 'Sit', x: 75, y: 86, size: 10, finger: 'Right Thumb' },
      { id: 'scope', label: 'Scope', x: 89, y: 30, size: 10, finger: 'Right Thumb' },
      { id: 'switch', label: 'Switch', x: 70, y: 50, size: 10, finger: 'Right Thumb' },
    ],
  },
  {
    id: '3-finger',
    title: '3-Finger Hybrid Rusher',
    subtitle: 'Left Claw Index + Dual Thumbs',
    difficulty: 'Intermediate',
    bestFor: 'CS Custom One-Tap · Fast Sit-Up Gloo Wall',
    fireButtonSize: '44% – 48%',
    ergonomicsNote: 'Left index finger top-left par Quick Switch ya Gloo Wall handle karta hai, jisse right thumb sirf drag headshot par focus kar sakta hai.',
    strengths: [
      'Jump aur drag fire ek saath bina thumb lift kiye ho sakta hai.',
      '1-Tap headshot ke turant baad left index se fast gloo wall ya weapon switch.',
      '2-Finger se shift hone ke liye sirf 3–4 din ki practice kaafi hai.',
    ],
    controls: [
      { id: 'l-fire', label: 'Switch', x: 14, y: 18, size: 11, finger: 'Left Index' },
      { id: 'gloo', label: 'Gloo', x: 27, y: 20, size: 11, finger: 'Left Index' },
      { id: 'joy', label: 'Move', x: 16, y: 74, size: 15, finger: 'Left Thumb' },
      { id: 'sprint', label: 'Sprint', x: 15, y: 48, size: 9, finger: 'Left Thumb' },
      { id: 'fire', label: 'Fire', x: 83, y: 72, size: 15, finger: 'Right Thumb' },
      { id: 'jump', label: 'Jump', x: 89, y: 45, size: 10, finger: 'Right Thumb' },
      { id: 'crouch', label: 'Sit', x: 71, y: 82, size: 10, finger: 'Right Thumb' },
      { id: 'scope', label: 'Scope', x: 88, y: 26, size: 10, finger: 'Right Thumb' },
    ],
  },
  {
    id: '4-finger',
    title: '4-Finger Pro Tournament Claw',
    subtitle: 'Full Dual-Index + Dual-Thumb Control',
    difficulty: 'Pro Competitive',
    bestFor: 'CS Esports · Double Sniper · BGMI/FF Rusher',
    fireButtonSize: '40% – 45%',
    ergonomicsNote: 'Left index se Gloo/Left-Fire aur Right index se Scope/Jump/Switch chalne se right thumb 100% free rehta hai aim aur fast drag ke liye.',
    strengths: [
      'Jump + Aim + Drag Fire + Sit-Up Gloo sab simultaneous execute hota hai.',
      'Double Sniper (AWM/M82B) switch speed maximum milti hai.',
      'Right thumb drag zone clear rehta hai, over-drag error kam hota hai.',
    ],
    controls: [
      { id: 'l-fire', label: 'L-Fire', x: 14, y: 18, size: 11, finger: 'Left Index' },
      { id: 'gloo', label: 'Gloo', x: 27, y: 20, size: 11, finger: 'Left Index' },
      { id: 'joy', label: 'Move', x: 16, y: 74, size: 15, finger: 'Left Thumb' },
      { id: 'crouch', label: 'Sit', x: 26, y: 54, size: 10, finger: 'Left Thumb' },
      { id: 'scope', label: 'Scope', x: 86, y: 18, size: 11, finger: 'Right Index' },
      { id: 'jump', label: 'Jump', x: 73, y: 20, size: 10, finger: 'Right Index' },
      { id: 'switch', label: 'Switch', x: 73, y: 38, size: 10, finger: 'Right Index' },
      { id: 'fire', label: 'Fire', x: 84, y: 73, size: 15, finger: 'Right Thumb' },
    ],
  },
  {
    id: '5-finger',
    title: '5-Finger Ultra Esports Claw',
    subtitle: 'Zero-Delay Split Utility & Rush Setup',
    difficulty: 'Esports / Large Screen (6.6"+)',
    bestFor: '6.7"+ Phones & Tablets · Insane Movement + Peak',
    fireButtonSize: '38% – 42%',
    ergonomicsNote: 'Left thumb movement par aur right thumb pure crosshair/drag par rehta hai; top corners aur middle finger se har movement button instant press hota hai.',
    strengths: [
      'Crouch, Jump, Prone, Scope aur Weapon Switch alag-alag fingers par distributed hote hain.',
      'Crosshair placement kabhi disturb nahi hoti kyunki right thumb sirf camera aur drag fire karta hai.',
      '1v4 clutch situations mein ultra-fast movement + instant gloo cover.',
    ],
    controls: [
      { id: 'l-fire', label: 'L-Fire', x: 13, y: 17, size: 11, finger: 'Left Index' },
      { id: 'gloo', label: 'Gloo', x: 26, y: 17, size: 10, finger: 'Left Index' },
      { id: 'joy', label: 'Move', x: 15, y: 74, size: 14, finger: 'Left Thumb' },
      { id: 'reload', label: 'Reload', x: 28, y: 66, size: 9, finger: 'Left Thumb' },
      { id: 'scope', label: 'Scope', x: 87, y: 17, size: 11, finger: 'Right Middle' },
      { id: 'jump', label: 'Jump', x: 74, y: 17, size: 10, finger: 'Right Index' },
      { id: 'crouch', label: 'Sit', x: 64, y: 26, size: 10, finger: 'Right Index' },
      { id: 'switch', label: 'Switch', x: 87, y: 36, size: 10, finger: 'Right Index' },
      { id: 'fire', label: 'Fire', x: 84, y: 75, size: 14, finger: 'Right Thumb' },
    ],
  },
  {
    id: '6-finger',
    title: '6-Finger Full Pro Claw',
    subtitle: 'Dual-Index + Dual-Middle + Dual-Thumb Zero-Delay Setup',
    difficulty: 'Pro / iPad & 6.7"+ Phones',
    bestFor: 'Tournament Rushers · Instant Crouch-Peek-Gloo Combos',
    fireButtonSize: '38% – 41%',
    ergonomicsNote:
      'Left Middle Gloo aur Left Index L-Fire par rehta hai, jabki Right Middle Scope aur Right Index Jump/Sit par rehta hai — dono thumbs 100% aim aur movement handle karte hain.',
    strengths: [
      'Har single action (L-Fire, Gloo, Scope, Jump, Sit, Switch) alag finger par dedicated hota hai.',
      'Fastest 360° Sit-Up Gloo Wall + instant weapon switch bina thumb movement tode.',
      'Tablets aur large-display gaming phones (ROG, RedMagic, iPad) ke liye sabse high ceiling.',
    ],
    controls: [
      { id: 'l-fire', label: 'L-Fire', x: 12, y: 17, size: 11, finger: 'Left Middle' },
      { id: 'gloo', label: 'Gloo', x: 25, y: 17, size: 11, finger: 'Left Index' },
      { id: 'sprint', label: 'Sprint', x: 14, y: 40, size: 9, finger: 'Left Index' },
      { id: 'joy', label: 'Move', x: 15, y: 75, size: 14, finger: 'Left Thumb' },
      { id: 'scope', label: 'Scope', x: 88, y: 17, size: 11, finger: 'Right Middle' },
      { id: 'jump', label: 'Jump', x: 75, y: 17, size: 10, finger: 'Right Index' },
      { id: 'crouch', label: 'Sit', x: 65, y: 27, size: 10, finger: 'Right Index' },
      { id: 'switch', label: 'Switch', x: 87, y: 38, size: 10, finger: 'Right Index' },
      { id: 'fire', label: 'Fire', x: 84, y: 75, size: 14, finger: 'Right Thumb' },
    ],
  },
];

export interface ProPlayerHudPreset {
  id: string;
  proName: string;
  archetype: string;
  fingerSetup: FingerSetup;
  weaponFocus: string;
  fireButtonPercent: string;
  glooSpeedTip: string;
  buttonSizes: {
    fire: string;
    gloo: string;
    jump: string;
    crouch: string;
    scope: string;
    quickSwitch: string;
  };
  hudSummaryText: string;
}

export const PRO_PLAYER_HUD_PRESETS: ProPlayerHudPreset[] = [
  {
    id: 'pro-onetap-3f',
    proName: 'One-Tap Rusher HUD',
    archetype: 'CS Custom · Desert Eagle / M1887',
    fingerSetup: '3-finger',
    weaponFocus: 'Desert Eagle · M1887 · Woodpecker',
    fireButtonPercent: '45%',
    glooSpeedTip: 'Left Index se top-left Gloo + Quick Switch press karein, right thumb sirf J-drag par rakhein.',
    buttonSizes: {
      fire: '45%',
      gloo: '68%',
      jump: '62%',
      crouch: '58%',
      scope: '52%',
      quickSwitch: '70%',
    },
    hudSummaryText:
      'Pro HUD: One-Tap Rusher (3-Finger) | Fire: 45% | Gloo: 68% (Top-Left) | Quick Switch: 70% | Jump: 62% | Sit: 58% | Scope: 52%',
  },
  {
    id: 'pro-cs-claw-4f',
    proName: 'Tournament CS 4-Finger Claw',
    archetype: 'Clash Squad Ranked · SMG + Shotgun',
    fingerSetup: '4-finger',
    weaponFocus: 'MP40 · UMP · M1887 · MAC10',
    fireButtonPercent: '42%',
    glooSpeedTip: 'Right Index se Jump + Scope aur Left Index se Left-Fire + Sit-Up Gloo wall 0.3s mein lagayein.',
    buttonSizes: {
      fire: '42%',
      gloo: '72%',
      jump: '64%',
      crouch: '64%',
      scope: '60%',
      quickSwitch: '66%',
    },
    hudSummaryText:
      'Pro HUD: Tournament CS 4-Finger Claw | Fire: 42% | Gloo: 72% (Top-Left) | Left-Fire: Top-Left | Jump/Scope: Right Index 64%/60% | Sit: 64%',
  },
  {
    id: 'pro-sniper-4f',
    proName: 'Double AWM Switcher HUD',
    archetype: 'Sniper / M82B Quick-Switch',
    fingerSetup: '4-finger',
    weaponFocus: 'Double AWM · M82B · Kar98k-Z',
    fireButtonPercent: '44%',
    glooSpeedTip: 'Quick Weapon Switch ko Right Index ke just neeche 76% par rakhein aur Scope hold par set karein.',
    buttonSizes: {
      fire: '44%',
      gloo: '65%',
      jump: '58%',
      crouch: '56%',
      scope: '74%',
      quickSwitch: '76%',
    },
    hudSummaryText:
      'Pro HUD: Double AWM Switcher (4-Finger) | Fire: 44% | Scope: 74% (Right Index) | Quick Switch: 76% | Gloo: 65% | Jump: 58%',
  },
  {
    id: 'pro-esports-5f',
    proName: 'Esports IGL 5-Finger Claw',
    archetype: 'BR Tournament · Full Movement + Peak',
    fingerSetup: '5-finger',
    weaponFocus: 'SCAR · Groza · AC80 · M1014',
    fireButtonPercent: '40%',
    glooSpeedTip: 'Right Middle se Scope aur Right Index se Jump/Crouch split karke zero crosshair drift paayein.',
    buttonSizes: {
      fire: '40%',
      gloo: '70%',
      jump: '62%',
      crouch: '62%',
      scope: '68%',
      quickSwitch: '68%',
    },
    hudSummaryText:
      'Pro HUD: Esports IGL 5-Finger Claw | Fire: 40% | Scope (R-Middle): 68% | Jump/Sit (R-Index): 62% | Gloo/L-Fire (L-Index): 70%',
  },
];

export interface PerformanceTierGuide {
  id: 'low' | 'mid' | 'flagship';
  title: string;
  ramRange: string;
  graphics: string;
  fps: string;
  shadow: string;
  highRes: string;
  lagTips: string[];
  batteryTips: string[];
}

export const PERFORMANCE_GUIDES: PerformanceTierGuide[] = [
  {
    id: 'low',
    title: 'Low-End Stability (2 GB – 4 GB RAM)',
    ramRange: '2 GB – 4 GB RAM',
    graphics: 'Smooth',
    fps: 'Normal / High (30–60 FPS)',
    shadow: 'OFF (Zaroori)',
    highRes: 'Normal',
    lagTips: [
      'Game launch se pehle sabhi background apps aur floating widgets band karein.',
      'Developer Options mein Window/Transition/Animator scale ko 0.5x ya OFF par set karein.',
      'Phone storage hamesha kam se kam 20% khaali rakhein aur unnecessary expansion packs delete karein.',
      'Game sound/mic ke alawa screen recording OFF rakhein taaki RAM bottleneck na ho.',
    ],
    batteryTips: [
      'Display brightness 55%–65% auto-brightness OFF par lock karein.',
      'Vibration, Haptics, Bluetooth aur Location (GPS) gaming se pehle band karein.',
      'Charge par lagakar kabhi mat khelein — battery heat hone par CPU 40% slow ho jata hai.',
    ],
  },
  {
    id: 'mid',
    title: 'Mid-Range Balanced (6 GB – 8 GB RAM)',
    ramRange: '6 GB – 8 GB RAM',
    graphics: 'Standard (CS) / Smooth (BR)',
    fps: 'High (60–90 FPS)',
    shadow: 'OFF (Rank) / ON (Lobby)',
    highRes: 'Normal',
    lagTips: [
      'Virtual RAM (RAM Plus / Extended RAM) agar 4GB+ badha rakha hai to 2GB par limit karein taaki storage I/O slow na ho.',
      'Phone Game Space / Game Turbo mein "Touch Response Boost" aur "Priority Network" ON rakhein.',
      'Har 2 matches ke baad lobby mein 30 sec cooling break dein agar back panel garam lage.',
    ],
    batteryTips: [
      'BR Rank mein 90Hz steady milne ke liye Standard + High FPS use karein — Ultra graphics se 35% zyada battery bachti hai.',
      '5G ki jagah stable Wi-Fi ya strong 4G+ lock use karne se battery drain aur ping spike dono kam hote hain.',
      'Dark mode system UI aur 30s screen timeout lagakar idle drain bachayein.',
    ],
  },
  {
    id: 'flagship',
    title: 'Flagship Esports (12 GB – 24 GB RAM)',
    ramRange: '12 GB – 24 GB RAM',
    graphics: 'Standard / Ultra',
    fps: 'High / 120–144 FPS',
    shadow: 'OFF (Competitive) / ON (Visual)',
    highRes: 'High',
    lagTips: [
      'Tournament aur CS Custom mein Ultra ki jagah Standard + Max FPS chunein taaki enemy spotting sharp aur thermal throttle zero rahe.',
      'Refresh rate display settings mein fixed 120Hz/144Hz lock karein (Auto-switch band karein).',
      '12GB–24GB RAM phones mein background audio/stream chalate waqt bhi Game Mode "Pro / Monster Mode" active rakhein.',
    ],
    batteryTips: [
      'Agar phone mein Bypass Charging (iQOO, ROG, RedMagic, Infinix GT, Samsung PD) hai to plugged-in khelte waqt ON karein.',
      '120Hz/144Hz tournaments ke liye chalayein aur normal lobby/grind ke liye 90Hz par shift karke 25% extra backup paayein.',
      'Protective thick rubber cover khelte waqt nikaal dein taaki heat fast dissipate ho.',
    ],
  },
];

export const LAG_FIX_CHECKLIST = [
  { id: 'storage-free', label: '15%+ Storage Khaali Rakha Hai (No Full Disk Lag)' },
  { id: 'expansion-clean', label: 'Unused Skins / Maps Expansion Pack Delete Kiye' },
  { id: 'dnd-on', label: 'Do Not Disturb + Call Popups Band Kiye' },
  { id: 'anim-scale', label: 'Developer Options Animation Scale 0.5x Set Kiya' },
  { id: 'thermal-check', label: 'Thick Phone Case Nikala & Charging Cable Disconnected' },
  { id: 'ping-lock', label: 'Stable Wi-Fi / 4G+ Network Verified (No 5G Tower Hop)' },
];
