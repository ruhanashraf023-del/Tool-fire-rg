export interface EsportsCircuit {
  id: 'ffic' | 'ffws' | 'ffmai';
  shortName: string;
  fullName: string;
  level: string;
  pathway: string;
  format: string;
  eligibility: string;
  proTip: string;
}

export interface RoadmapStage {
  id: string;
  stageNumber: number;
  title: string;
  timeframe: string;
  focusArea: string;
  checklist: string[];
  deliverable: string;
}

export interface EsportsRoleBlueprint {
  role: string;
  primaryDuty: string;
  weapons: string;
  activeSkill: string;
  passiveCombo: string;
  pet: string;
  commsRule: string;
}

export const ESPORTS_CIRCUITS: EsportsCircuit[] = [
  {
    id: 'ffic',
    shortName: 'FFIC',
    fullName: 'Free Fire India Championship',
    level: 'India National Tier-1 Major',
    pathway: 'In-Game FFC Mode Qualifiers → Group Stage → Play-Ins → Grand Finals',
    format: '48+ Top Squads · 12-Team Lobbies · 6 Maps/Day (Placement + Kill Points)',
    eligibility: '4 Active + 1 Sub (All verified Indian Mobile Accounts, Min Level & Rank requirement, Strictly Mobile Only — No Emulator/GFX/Scripts)',
    proTip: 'FFC Qualifier window sirf 4–6 hours open rehta hai aur top 10 games count hote hain. Fixed Drop Spot aur 100% survival top-3 finish focus rakho.',
  },
  {
    id: 'ffws',
    shortName: 'FFWS',
    fullName: 'Free Fire World Series',
    level: 'Global World Championship',
    pathway: 'Regional Championship (e.g., FFIC / FFWS SEA / Brazil) → Knockout Stage → Point Rush → Grand Finals',
    format: 'Point Rush + Champion Rush Rule (Grand Finals me 80 Points cross karne ke baad next Booyah jeetne wali team Champion banti hai)',
    eligibility: 'Top 1–2 Regional League Champions · LAN Stage Standard Devices · Strict Fair Play Check',
    proTip: 'FFWS Grand Finals me early point rush aur Champion Rush trigger point par third-party control sabse bada factor hota hai.',
  },
  {
    id: 'ffmai',
    shortName: 'FFMAI',
    fullName: 'Free Fire Major / India Invitational & Pro Circuit',
    level: 'Tier-1 / Tier-2 Pro Invitational & Open Scrims',
    pathway: 'Open Community Qualifiers / Org Invites → League Weeks → Semi-Finals → LAN / Online Finals',
    format: 'BR 12-Squad Lobbies + Clash Squad Exhibition Cups · Official Point System (Booyah 12 pts, #2 9 pts, 1 Kill = 1 pt)',
    eligibility: 'Registered 4–5 Player Roster · Org or Underdog Squad · Discord/Admin Check-In Mandatory',
    proTip: 'Underdog squads ke liye Tier-3 → Tier-2 → FFMAI Invitational ladder climb karne ke liye regular 6-match scrim consistency sabse zaroori hai.',
  },
];

export const OFFICIAL_POINT_TABLE = [
  { rank: '#1 (Booyah)', pts: 12 },
  { rank: '#2', pts: 9 },
  { rank: '#3', pts: 8 },
  { rank: '#4', pts: 7 },
  { rank: '#5', pts: 6 },
  { rank: '#6', pts: 5 },
  { rank: '#7', pts: 4 },
  { rank: '#8', pts: 3 },
  { rank: '#9', pts: 2 },
  { rank: '#10', pts: 1 },
  { rank: '#11 – #12', pts: 0 },
];

export const ESPORTS_ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: 'Stage 1: Mechanical & Device Foundation',
    timeframe: 'Week 1–2',
    focusArea: 'HUD, Sensitivity & Sit-Up Gloo',
    checklist: [
      '4-Finger ya 5-Finger Claw HUD lock karo (Fire, Crouch, Gloo, Scope alag fingers par)',
      'Apne phone ke RAM/Hz ke hisaab se fixed Sensitivity save karo (baar-baar mat badlo)',
      'Training Ground me daily 20 mins One-Tap + SMG Drag + 15 mins Instant Sit-Up Gloo practice',
    ],
    deliverable: '60%+ headshot consistency in 1v1 & <550ms Sit-Up Gloo wall.',
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: 'Stage 2: Fixed 4-Man Squad & Role Lock',
    timeframe: 'Week 3–4',
    focusArea: 'Team Composition & Synergy',
    checklist: [
      '4 permanent teammates + 1 substitute fix karo (same time slot availability)',
      'Roles assign karo: 1 IGL, 2 Entry Rushers, 1 Support / Sniper-Nader',
      '4-Character + Pet combo aapas me divide karo (ek Falco, ek Mr. Waggor, ek Dreki/Ottero)',
    ],
    deliverable: 'Zero role clash — har player jaanta hai zone me kab entry aur kab cover dena hai.',
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: 'Stage 3: Macro Map Mastery & Drop Spots',
    timeframe: 'Month 2',
    focusArea: 'Bermuda · Purgatory · Kalahari · NeXTerra',
    checklist: [
      'Har map par 1 Primary Drop + 1 Backup Drop decide karo (e.g. Bermuda me Observatory/Shipyard)',
      '1:30 min Split Loot timing follow karo — har player ko 3+ Gloo, Vest Lv2+, aur Medkits',
      'Zone 2 aur Zone 3 ke liye Launchpad + Vehicle rotation routes yaad rakho',
    ],
    deliverable: 'Har scrim me bina early wipe hue Top-5 compound reach karna.',
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: 'Stage 4: Tier-3 & Tier-2 Paid/Free Scrims Grind',
    timeframe: 'Month 2–3',
    focusArea: 'Daily Competitive Lobbies & VOD Review',
    checklist: [
      'Roz kam se kam 2–3 custom scrim lobbies (4–6 matches) khelo serious teams ke saath',
      'Har match record karo aur raat ko 15 mins team ke saath mistake VOD review karo',
      'Kill feed tracking aur third-party timing par IGL calls sharp karo',
    ],
    deliverable: 'Tier-3 scrims me consistent Top-3 overall leaderboard finish.',
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    title: 'Stage 5: FFC Mode, FFIC & FFMAI Qualifiers',
    timeframe: 'Tournament Season',
    focusArea: 'Official Rules, Fair Play & Qualifier Format',
    checklist: [
      'Official announcement check karo, FFC squad room banakar 4+1 roster lock karo',
      'Qualification window me tilt mat ho — pehle 3 matches me safe placement + 5–7 kills nikalo',
      '100% Fair Play verify karo: mobile only, stable 5G/WiFi ping, zero unauthorized apps',
    ],
    deliverable: 'Top Bracket qualification for Play-Ins / Invitational Leagues.',
  },
  {
    id: 'stage-6',
    stageNumber: 6,
    title: 'Stage 6: Org Trials, FFWS Readiness & Content',
    timeframe: 'Pro Tier',
    focusArea: 'LAN Mindset, Sponsorships & Personal Brand',
    checklist: [
      'Scrim stats, K/D, damage, aur clutch clips ka 90-second Esports Portfolio video banao',
      'Clear & calm voice comms under pressure (panic shout band, short callouts)',
      'YouTube / Instagram par highlights aur tournament vlogs daalo org visibility ke liye',
    ],
    deliverable: 'Ready for Tier-1 Esports Orgs, FFIC Finals & FFWS Global Stage.',
  },
];

export const ESPORTS_ROLE_BLUEPRINTS: EsportsRoleBlueprint[] = [
  {
    role: 'IGL (In-Game Leader)',
    primaryDuty: 'Zone prediction, rotation timing, fight engage/disengage callouts & drop-spot control.',
    weapons: 'GROZA / SCAR + M1014 / MP40',
    activeSkill: 'Homer / Skyler / K',
    passiveCombo: 'Moco + Kelly + Hayato',
    pet: 'Falco / Dreki',
    commsRule: 'Short & decisive: "2 knock East wall, push in 3-2-1" — zero argument during match.',
  },
  {
    role: 'Primary Entry Rusher',
    primaryDuty: 'First contact lena, gloo wall todna, knock create karke space banana.',
    weapons: 'MP40 / UMP + M1887',
    activeSkill: 'Tatsuya / Orion',
    passiveCombo: 'Kelly + Hayato + Jota',
    pet: 'Detective Panda / Ottero',
    commsRule: 'Knock ya HP low hote hi exact direction call karo: "100 white left box, trade me".',
  },
  {
    role: 'Support / Grenadier',
    primaryDuty: 'Gloo cover dena, revive backup, cooked grenade se enemy cover todna.',
    weapons: 'UMP / Bizon + Woodpecker / M4A1',
    activeSkill: 'Dimitri / Chrono / Skyler',
    passiveCombo: 'Nairi + Sonia + Alvaro',
    pet: 'Mr. Waggor / Beaston',
    commsRule: 'Har revive aur nade count teammate ko batao: "2 nades left, throwing behind rock".',
  },
  {
    role: 'Sniper / Overwatch',
    primaryDuty: 'High-ground cover, crossfire knocks, anti-gloo wall break & third-party picks.',
    weapons: 'AWM + M82B (ya M82B + MP40)',
    activeSkill: 'Iris / Santino',
    passiveCombo: 'Rafael + Maro + Laura',
    pet: 'Yeti / Rockie',
    commsRule: 'Har tag aur knocked bleedout announce karo taaki rusher turant push kare.',
  },
];
