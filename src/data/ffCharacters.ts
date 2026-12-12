export type CharacterSkillType = 'Active' | 'Passive';
export type CharacterRole = 'Rusher' | 'Healer' | 'Sniper' | 'Support' | 'Defense';

export interface FFCharacter {
  id: string;
  name: string;
  skillName: string;
  type: CharacterSkillType;
  role: CharacterRole;
  description: string;
  bestWith: string[];
}

export interface FFComboPreset {
  id: string;
  title: string;
  roleTag: 'Best Rusher' | 'CS Rank Rush' | '1v4 Clutch' | 'One-Tap Headshot' | 'Sniper Support';
  activeCharacter: string;
  passiveCharacters: [string, string, string];
  pet: string;
  loadout: string;
  whyItWorks: string;
  rusherSensitivity: {
    general: number;
    redDot: number;
    scope2x: number;
    scope4x: number;
    sniper: number;
    freeLook: number;
    fireButton: string;
  };
}

export const FF_CHARACTER_COMBOS: FFComboPreset[] = [
  {
    id: 'rusher-tatsuya-meta',
    title: 'God-Tier Aggressive Rusher Combo',
    roleTag: 'Best Rusher',
    activeCharacter: 'Tatsuya',
    passiveCharacters: ['Kelly', 'Hayato', 'Luna'],
    pet: 'Falco (BR) / Dreki (CS)',
    loadout: 'Bonfire · MP40 / M1887',
    whyItWorks:
      'Tatsuya ka double Rebel Rush dash enemy ke peeche jaane ya cover lene me best hai. Luna fire rate (+8%) aur movement badhati hai, Hayato armor penetration deta hai, aur Kelly sprint speed se rusher ko unstoppable banati hai.',
    rusherSensitivity: {
      general: 196,
      redDot: 184,
      scope2x: 168,
      scope4x: 146,
      sniper: 112,
      freeLook: 155,
      fireButton: '44% (Fast One-Tap)',
    },
  },
  {
    id: 'rusher-orion-ep',
    title: 'Infinite Shield Rusher (Orion Meta)',
    roleTag: 'CS Rank Rush',
    activeCharacter: 'Orion',
    passiveCharacters: ['Miguel', 'Jota', 'Kelly'],
    pet: 'Ottero / Cactus',
    loadout: 'Supply Crate · Shotgun / SMG',
    whyItWorks:
      'Orion ko shield ON karne ke liye EP chahiye hota hai, aur Miguel har kill/knock par 200 EP deta hai! Saath me Jota har enemy knock par instant HP heal karta hai aur Kelly speed badhati hai — close range 1v3 ke liye sabse lethal combo.',
    rusherSensitivity: {
      general: 192,
      redDot: 180,
      scope2x: 162,
      scope4x: 140,
      sniper: 105,
      freeLook: 148,
      fireButton: '46% (SMG Drag)',
    },
  },
  {
    id: 'rusher-alok-clutch',
    title: '1v4 Custom & Fast Movement Rusher',
    roleTag: '1v4 Clutch',
    activeCharacter: 'DJ Alok',
    passiveCharacters: ['Hayato', 'Joseph', 'Caroline'],
    pet: 'Beaston (Grenade Range)',
    loadout: 'Bounty Token · M1887 / M1014',
    whyItWorks:
      'DJ Alok 15% movement speed aur 5 HP/sec heal deta hai. Caroline shotgun pakadne par speed aur badhati hai, Joseph hit padne par speed + immunity deta hai, aur Hayato vest todne me madad karta hai.',
    rusherSensitivity: {
      general: 198,
      redDot: 186,
      scope2x: 170,
      scope4x: 148,
      sniper: 110,
      freeLook: 160,
      fireButton: '42% (One-Tap)',
    },
  },
  {
    id: 'rusher-homer-entry',
    title: 'CS Rank Entry Rusher (Enemy Slow)',
    roleTag: 'CS Rank Rush',
    activeCharacter: 'Homer',
    passiveCharacters: ['Moco', 'Dasha', 'Jota'],
    pet: 'Mr. Waggor (Gloo Wall)',
    loadout: 'Armor Crate · UMP / Bizon',
    whyItWorks:
      'Homer ka drone enemy ki movement aur firing speed dono slow kar deta hai. Moco uski location mark karti hai, Dasha recoil aur rate of fire boost deti hai, aur Jota knock par health bhar deta hai.',
    rusherSensitivity: {
      general: 190,
      redDot: 178,
      scope2x: 160,
      scope4x: 142,
      sniper: 108,
      freeLook: 145,
      fireButton: '47% (Recoil Control)',
    },
  },
  {
    id: 'onetap-headshot-combo',
    title: 'One-Tap & Drag Headshot Combo',
    roleTag: 'One-Tap Headshot',
    activeCharacter: 'Tatsuya',
    passiveCharacters: ['D-Bee', 'Laura', 'Luna'],
    pet: 'Rockie (Cooldown)',
    loadout: 'Bonfire · Desert Eagle / Woodpecker',
    whyItWorks:
      'D-Bee chalte hue firing me 45% tak accuracy aur 30% speed deta hai, jo drag headshot ke liye zaroori hai. Laura scope kholte hi accuracy lock karti hai aur Luna bullet speed tej rakhti hai.',
    rusherSensitivity: {
      general: 200,
      redDot: 190,
      scope2x: 172,
      scope4x: 152,
      sniper: 118,
      freeLook: 162,
      fireButton: '43% (Desert Eagle)',
    },
  },
  {
    id: 'sniper-support-combo',
    title: 'Pro Double-Sniper & Support Combo',
    roleTag: 'Sniper Support',
    activeCharacter: 'Iris',
    passiveCharacters: ['Rafael', 'Maro', 'Laura'],
    pet: 'Yeti / Falco',
    loadout: 'Scan · Double AWM / M82B',
    whyItWorks:
      'Rafael sniper ko inbuilt silencer deta hai aur knocked enemy ko 85% fast khatam karta hai. Iris gloo wall ke aar-paar enemy mark karke damage deti hai, jabki Maro aur Laura long-range headshot damage badhate hain.',
    rusherSensitivity: {
      general: 172,
      redDot: 155,
      scope2x: 140,
      scope4x: 128,
      sniper: 94,
      freeLook: 135,
      fireButton: '52% (Quick Switch)',
    },
  },
];

export const FF_CHARACTERS: FFCharacter[] = [
  {
    id: 'tatsuya',
    name: 'Tatsuya',
    skillName: 'Rebel Rush',
    type: 'Active',
    role: 'Rusher',
    description:
      '0.3s ke liye tezi se aage dash karta hai (2 charges store hote hain). Close-range rush aur instant angle change ke liye #1 active skill.',
    bestWith: ['Kelly', 'Hayato', 'Luna', 'D-Bee'],
  },
  {
    id: 'orion',
    name: 'Orion',
    skillName: 'Crimson Crush',
    type: 'Active',
    role: 'Rusher',
    description:
      '3 sec ke liye invincible crimson sphere banata hai aur 5m ke andar enemies se HP absorb karta hai (200 EP chahiye).',
    bestWith: ['Miguel', 'Jota', 'Kelly', 'Antonio'],
  },
  {
    id: 'alok',
    name: 'DJ Alok',
    skillName: 'Drop the Beat',
    type: 'Active',
    role: 'Healer',
    description:
      '5m aura banata hai jo 15% movement speed aur 10 sec tak 3–5 HP/sec heal deta hai. All-rounder aur rusher dono ke liye classic.',
    bestWith: ['Kelly', 'Hayato', 'Joseph', 'Caroline'],
  },
  {
    id: 'k',
    name: 'K (Captain Booyah)',
    skillName: 'Master of All',
    type: 'Active',
    role: 'Healer',
    description:
      'Max EP +50 karta hai. Jiu-jitsu mode me EP ko fast HP me badalta hai aur Psychology mode me EP recover karta hai.',
    bestWith: ['Miguel', 'Luqueta', 'Jota', 'Moco'],
  },
  {
    id: 'homer',
    name: 'Homer',
    skillName: 'Senses Shockwave',
    type: 'Active',
    role: 'Rusher',
    description:
      'Sabse paas wale enemy par drone bhejta hai jo 25 damage ke saath uski movement aur firing speed slow kar deta hai.',
    bestWith: ['Moco', 'Dasha', 'Jota', 'Hayato'],
  },
  {
    id: 'wukong',
    name: 'Wukong',
    skillName: 'Camouflage',
    type: 'Active',
    role: 'Rusher',
    description:
      'Bush me badal jata hai jisse enemy ka auto-aim lock tut jata hai. Har knockdown par cooldown turant reset hota hai.',
    bestWith: ['Kelly', 'Hayato', 'Rafael', 'Jota'],
  },
  {
    id: 'skyler',
    name: 'Skyler',
    skillName: 'Riptide Rhythm',
    type: 'Active',
    role: 'Support',
    description:
      'Sonic wave se ek baar me 5 Gloo Walls ko damage/break karta hai aur rushers ka rasta saaf karta hai.',
    bestWith: ['Nairi', 'Moco', 'Kelly', 'Hayato'],
  },
  {
    id: 'chrono',
    name: 'Chrono',
    skillName: 'Time Turner',
    type: 'Active',
    role: 'Defense',
    description:
      'Impenetrable force field banata hai jo 800 damage rok sakta hai — revive karne ya open me cover lene ke liye best.',
    bestWith: ['Thiva', 'Dimitri', 'Kelly', 'Laura'],
  },
  {
    id: 'dimitri',
    name: 'Dimitri',
    skillName: 'Healing Heartbeat',
    type: 'Active',
    role: 'Healer',
    description:
      'Healing zone banata hai jisme knocked teammates bina help ke khud self-revive ho sakte hain.',
    bestWith: ['Thiva', 'Sonia', 'Nairi', 'Jota'],
  },
  {
    id: 'iris',
    name: 'Iris',
    skillName: 'Wall Brawl',
    type: 'Active',
    role: 'Sniper',
    description:
      'Gloo Wall par goli maarne se peeche chhupe enemies mark hote hain aur wall ke aar-paar damage jaata hai.',
    bestWith: ['Rafael', 'Moco', 'Laura', 'Maro'],
  },
  {
    id: 'santino',
    name: 'Santino',
    skillName: 'Shape Splitter',
    type: 'Active',
    role: 'Support',
    description:
      'Mannequin spawn karta hai aur dobara skill dabane par uski jagah teleport ho jata hai — bait aur flank ke liye best.',
    bestWith: ['Kelly', 'Moco', 'Luna', 'D-Bee'],
  },
  {
    id: 'a124',
    name: 'A124',
    skillName: 'Thrill of Battle',
    type: 'Active',
    role: 'Rusher',
    description:
      '8m electromagnetic wave chhodti hai jo enemies ki active skills aur interaction countdown 20 sec tak disable kar deti hai.',
    bestWith: ['Tatsuya', 'Hayato', 'Jota', 'Kelly'],
  },
  {
    id: 'kelly',
    name: 'Kelly',
    skillName: 'Dash / Deadly Velocity',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Sprint speed +6% badhati hai aur 4 sec daudne ke baad pehli goli par extra 106% critical damage deti hai.',
    bestWith: ['Tatsuya', 'DJ Alok', 'Hayato', 'Luna'],
  },
  {
    id: 'hayato',
    name: 'Hayato',
    skillName: 'Bushido',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Jitni HP kam hoti hai utni zyada Armor Penetration milti hai (har 10% HP loss par +5% penetration). Level 3/4 vest todne ke liye best.',
    bestWith: ['Tatsuya', 'DJ Alok', 'Jota', 'Kelly'],
  },
  {
    id: 'luna',
    name: 'Luna',
    skillName: 'Fight-or-Flight',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Fire rate +8% badhati hai aur jab aap enemy ko hit karte hain toh fire rate movement speed me convert hota hai.',
    bestWith: ['Tatsuya', 'D-Bee', 'Kelly', 'Hayato'],
  },
  {
    id: 'jota',
    name: 'Jota',
    skillName: 'Sustained Raids',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Gun se enemy ko hit karne par thodi HP aur knock karne par turant 20% max HP recover karta hai.',
    bestWith: ['Orion', 'Tatsuya', 'Homer', 'Hayato'],
  },
  {
    id: 'miguel',
    name: 'Miguel',
    skillName: 'Crazy Slayer',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Har knockdown par turant 200 EP deta hai. Orion aur K ke saath mandatory passive partner hai.',
    bestWith: ['Orion', 'K', 'Jota', 'Kelly'],
  },
  {
    id: 'moco',
    name: 'Moco',
    skillName: 'Hacker’s Eye',
    type: 'Passive',
    role: 'Support',
    description:
      'Jis enemy ko aap goli maarte hain uske upar 5 sec tak arrow mark rehta hai jo poore squad ko dikhta hai.',
    bestWith: ['Homer', 'Iris', 'Maro', 'Skyler'],
  },
  {
    id: 'dasha',
    name: 'Dasha',
    skillName: 'Partying On',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Knockdown ke baad rate of fire (+18%) aur movement speed (+12%) badhati hai, saath hi recoil aur fall damage kam karti hai.',
    bestWith: ['Homer', 'Tatsuya', 'Kelly', 'Luna'],
  },
  {
    id: 'd-bee',
    name: 'D-Bee',
    skillName: 'Bullet Beats',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Move karte hue fire karne par movement speed +30% aur accuracy +45% badh jati hai — drag & SMG rushers ke liye gold.',
    bestWith: ['Tatsuya', 'Luna', 'Laura', 'Kelly'],
  },
  {
    id: 'rafael',
    name: 'Rafael',
    skillName: 'Dead Silent',
    type: 'Passive',
    role: 'Sniper',
    description:
      'Sniper aur Marksman rifles ko silencer deta hai aur aapke dwara knocked enemies 85% tezi se bleed out hote hain.',
    bestWith: ['Iris', 'Maro', 'Laura', 'Moco'],
  },
  {
    id: 'laura',
    name: 'Laura',
    skillName: 'Sharp Shooter',
    type: 'Passive',
    role: 'Sniper',
    description:
      'Scope kholne (ADS) par gun accuracy +50% badh jati hai. Sniper aur AR headshot ke liye best.',
    bestWith: ['Rafael', 'Maro', 'D-Bee', 'Iris'],
  },
  {
    id: 'maro',
    name: 'Maro',
    skillName: 'Falcon Fervor',
    type: 'Passive',
    role: 'Sniper',
    description:
      'Distance ke saath damage +25% tak badhata hai aur Moco se marked enemies par extra +3.5% damage deta hai.',
    bestWith: ['Rafael', 'Moco', 'Laura', 'Iris'],
  },
  {
    id: 'sonia',
    name: 'Sonia',
    skillName: 'Nano Lifeshield',
    type: 'Passive',
    role: 'Defense',
    description:
      'Fatal damage lagne par 0.4s invulnerable hoti hai aur 100 HP shield deti hai; 3 sec me enemy knock karne par aap bach jaate hain.',
    bestWith: ['Dimitri', 'Thiva', 'Nairi', 'Orion'],
  },
  {
    id: 'nairi',
    name: 'Nairi',
    skillName: 'Ice Iron',
    type: 'Passive',
    role: 'Defense',
    description:
      'Gloo Wall lagane par wall ki durability recover hoti hai aur har second aapko +20 HP heal milti hai.',
    bestWith: ['Dimitri', 'Sonia', 'Skyler', 'Chrono'],
  },
  {
    id: 'caroline',
    name: 'Caroline',
    skillName: 'Agility',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Shotgun (M1887 / M1014) haath me pakadne par movement speed +16% badh jati hai.',
    bestWith: ['DJ Alok', 'Tatsuya', 'Kelly', 'Joseph'],
  },
  {
    id: 'joseph',
    name: 'Joseph',
    skillName: 'Silver Spoon',
    type: 'Passive',
    role: 'Rusher',
    description:
      'Disruptive effects (jaise Homer slow, Moco mark, A124) block karta hai aur 10% movement speed deta hai.',
    bestWith: ['DJ Alok', 'Tatsuya', 'Caroline', 'Kelly'],
  },
];

export interface FFPet {
  id: string;
  name: string;
  skillName: string;
  bestMode: 'BR Rank' | 'CS Rank' | 'Custom / Rush' | 'All Modes';
  ability: string;
  bestCharacters: string[];
}

export const FF_PETS: FFPet[] = [
  {
    id: 'falco',
    name: 'Falco',
    skillName: 'Skyline Spree',
    bestMode: 'BR Rank',
    ability: 'Skydive speed +45% aur parachute khulne ke baad gliding speed +50% — hot-drop sabse pehle land karne ke liye mandatory.',
    bestCharacters: ['Tatsuya', 'DJ Alok', 'Kelly'],
  },
  {
    id: 'mr-waggor',
    name: 'Mr. Waggor',
    skillName: 'Smooth Gloo',
    bestMode: 'BR Rank',
    ability: 'Jab aapke paas 2 se kam Gloo Walls hoti hain toh har 100 sec me 1 free Gloo Wall banata hai.',
    bestCharacters: ['Nairi', 'Skyler', 'Homer'],
  },
  {
    id: 'dreki',
    name: 'Dreki',
    skillName: 'Dragon Glare',
    bestMode: 'CS Rank',
    ability: '30m ke andar medkit use karne wale enemies ki location 5 sec tak mark karta hai — rush timing pakadne ke liye best.',
    bestCharacters: ['Homer', 'Tatsuya', 'Moco'],
  },
  {
    id: 'rockie',
    name: 'Rockie',
    skillName: 'Stay Chill',
    bestMode: 'All Modes',
    ability: 'Active character skill ka cooldown time 15% kam karta hai — Alok, Chrono, Skyler ya Homer ke saath best.',
    bestCharacters: ['Chrono', 'Skyler', 'Homer', 'DJ Alok'],
  },
  {
    id: 'ottero',
    name: 'Ottero',
    skillName: 'Double Blubber',
    bestMode: 'CS Rank',
    ability: 'Treatment Pistol ya Medkit use karte waqt jitna HP recover hota hai uska 65% EP ke roop me milta hai.',
    bestCharacters: ['Orion', 'K', 'Miguel'],
  },
  {
    id: 'beaston',
    name: 'Beaston',
    skillName: 'Helping Hand',
    bestMode: 'CS Rank',
    ability: 'Grenade, Gloo Wall, Flashbang aur Smoke throw distance +30% badhata hai — CS nade rusher ke liye lethal.',
    bestCharacters: ['DJ Alok', 'Tatsuya', 'A124'],
  },
  {
    id: 'agent-hop',
    name: 'Agent Hop',
    skillName: 'Bouncing Bonus',
    bestMode: 'BR Rank',
    ability: 'Har baar safe zone shrink hone par 50 EP free milta hai — Orion aur K users ke liye best zone pet.',
    bestCharacters: ['Orion', 'K', 'Dimitri'],
  },
  {
    id: 'detective-panda',
    name: 'Detective Panda',
    skillName: 'Panda’s Blessings',
    bestMode: 'Custom / Rush',
    ability: 'Har kill par +10 HP turant recover karta hai — Jota ke saath milkar 1v4 rush survival badhata hai.',
    bestCharacters: ['Jota', 'Tatsuya', 'DJ Alok'],
  },
  {
    id: 'cactus',
    name: 'Cactus',
    skillName: 'Self-Sufficient',
    bestMode: 'BR Rank',
    ability: '6 sec ek jagah rukne par har second +10 EP deta hai (100 EP tak) — zero cost Orion recharge.',
    bestCharacters: ['Orion', 'K', 'Iris'],
  },
  {
    id: 'yeti',
    name: 'Yeti',
    skillName: 'Frost Fortress',
    bestMode: 'All Modes',
    ability: 'Har 90 sec me explosives/grenade damage ko 30% kam karta hai — CS Rank nade spam se bachav.',
    bestCharacters: ['Iris', 'Rafael', 'Dimitri'],
  },
];

