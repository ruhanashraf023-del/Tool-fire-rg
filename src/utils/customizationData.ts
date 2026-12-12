export interface SpecialUnicodeGroup {
  group: string;
  items: { char: string; label: string }[];
}

export const SPECIAL_UNICODE_GROUPS: SpecialUnicodeGroup[] = [
  {
    group: 'Crowns & Royals',
    items: [
      { char: '亗', label: 'King' },
      { char: '♛', label: 'Queen Crown' },
      { char: '♚', label: 'Solid Crown' },
      { char: '么', label: 'Clan Mark' },
      { char: '〆', label: 'Slash Tag' },
      { char: '々', label: 'Echo' },
    ],
  },
  {
    group: 'Pro Wings & Brackets',
    items: [
      { char: '꧁', label: 'Left Wing' },
      { char: '꧂', label: 'Right Wing' },
      { char: '『', label: 'Left Bracket' },
      { char: '』', label: 'Right Bracket' },
      { char: '【', label: 'Heavy L' },
      { char: '】', label: 'Heavy R' },
    ],
  },
  {
    group: 'Combat & Weapons',
    items: [
      { char: '⚔', label: 'Swords' },
      { char: '☠', label: 'Skull' },
      { char: '⚡', label: 'Bolt' },
      { char: '⌖', label: 'Crosshair' },
      { char: '☢', label: 'Hazard' },
      { char: '★', label: 'Star' },
    ],
  },
  {
    group: 'Aesthetic & Space',
    items: [
      { char: '×͜×', label: 'Smile X' },
      { char: 'ツ', label: 'Tsu' },
      { char: '✿', label: 'Flower' },
      { char: '࿐', label: 'Breeze' },
      { char: 'ᵀᴱ', label: 'Mini TE' },
      { char: 'ㅤ', label: 'FF Space' },
    ],
  },
];

export type OrgNameType = 'clan' | 'guild' | 'studio';

export const CLAN_TAGS_AND_SYMBOLS = [
  { id: 'te', tag: '『TE』', label: 'TE Bracket' },
  { id: 'ind', tag: 'ɪɴᴅ么', label: 'IND Clan' },
  { id: 'prime', tag: 'ƤƦƖMЄ亗', label: 'Prime Crown' },
  { id: 'god', tag: 'ᴳᵒᵈ⚡', label: 'God Bolt' },
  { id: 'studio', tag: '❖STUDIO❖', label: 'Studio Crest' },
  { id: 'xpro', tag: '×͜× ', label: 'Pro X-Face' },
];

export function generateOrgNames(baseWord: string, type: OrgNameType, tagPrefix: string): string[] {
  const clean = baseWord.trim() || 'Prime';
  const upper = clean.toUpperCase();

  if (type === 'clan') {
    return [
      `${tagPrefix}ㅤ${clean}ㅤESPORTS`,
      `꧁༺${upper}ㅤCLAN༻꧂`,
      `亗ㅤ${clean}ㅤARMYㅤ亗`,
      `『${upper.slice(0, 3)}』${clean}ㅤSQUAD`,
      `⚔ㅤTEAMㅤ${upper}ㅤ⚡`,
      `×͜×ㅤ${clean}ㅤRUSHERSㅤ么`,
    ];
  }
  if (type === 'guild') {
    return [
      `${tagPrefix}ㅤ${upper}ㅤGUILD`,
      `【${upper.slice(0, 3)}】${clean}ㅤLEGION`,
      `♛ㅤ${clean}ㅤEMPIREㅤ♛`,
      `༄༂${clean}ㅤBROTHERS༂࿐`,
      `★ㅤ${upper}ㅤWARLORDSㅤツ`,
      `⌖ㅤ${clean}ㅤDYNASTYㅤ么`,
    ];
  }
  // Studio / Channel Guide Names
  return [
    `${clean}ㅤGAMINGㅤSTUDIO`,
    `『${upper.slice(0, 3)}』${clean}ㅤGUIDEㅤPRO`,
    `⚡ㅤ${clean}ㅤPLAYSㅤTV`,
    `❖ㅤ${upper}ㅤESPORTSㅤLAB`,
    `亗ㅤ${clean}ㅤSENSITIVITYㅤHUB`,
    `★ㅤ${clean}ㅤARENAㅤLIVEㅤ★`,
  ];
}

export interface BioTemplate {
  id: string;
  category: 'VIP Attitude' | 'Pro Rusher' | 'Sniper King' | 'Studio / Guild';
  title: string;
  ffColoredBio: string;
  cleanBio: string;
}

export const BIO_TEMPLATES: BioTemplate[] = [
  {
    id: 'vip-king',
    category: 'VIP Attitude',
    title: 'VIP Attitude Royal',
    ffColoredBio: '[FFD700]♛ VIP PRIME ♛\n[FFFFFF]Naam Sunte Hi Lobby Silent\n[FF3B30]⚡ 1-Tap Specialist | {TAG}',
    cleanBio: '♛ VIP {NAME} ♛\nNaam Sunte Hi Lobby Silent\n⚡ 1-Tap Specialist · {TAG}',
  },
  {
    id: 'vip-lone',
    category: 'VIP Attitude',
    title: 'Silent Killer VIP',
    ffColoredBio: '[00F5A0]亗 {NAME} 亗\n[FFFFFF]No Mercy · Only Red Numbers\n[FFD700]Guild: {TAG} | CS King',
    cleanBio: '亗 {NAME} 亗\nNo Mercy · Only Red Numbers\nGuild: {TAG} · CS Custom King',
  },
  {
    id: 'pro-rusher',
    category: 'Pro Rusher',
    title: 'Pro Tournament Rusher',
    ffColoredBio: '[FF453A]⚔ RUSHER: {NAME}\n[FFFFFF]M1887 + Desert Eagle · {DEVICE}\n[FFD700]IGL & Fast Gloo Wall | {TAG}',
    cleanBio: '⚔ RUSHER: {NAME}\nM1887 + Desert Eagle · {DEVICE}\nFast Gloo Wall · {TAG}',
  },
  {
    id: 'sniper-god',
    category: 'Sniper King',
    title: 'Double Sniper Quick-Switch',
    ffColoredBio: '[38BDF8]⌖ DOUBLE AWM: {NAME}\n[FFFFFF]0.2s Quick Switch · Zero Miss\n[FFD700]Clan: {TAG}',
    cleanBio: '⌖ DOUBLE AWM: {NAME}\n0.2s Quick Switch · Zero Miss\nClan: {TAG}',
  },
  {
    id: 'studio-creator',
    category: 'Studio / Guild',
    title: 'Channel & Guild Leader Bio',
    ffColoredBio: '[FFD700]❖ {NAME} GAMING STUDIO\n[FFFFFF]Daily Sensitivity + Custom Rooms\n[00F5A0]Join {TAG} | Subscribe YT',
    cleanBio: '❖ {NAME} GAMING STUDIO\nDaily Sensitivity + Custom Rooms\nJoin {TAG} · Pro Guild Leader',
  },
];

export type EmblemShape = 'shield' | 'samurai' | 'crown' | 'crosshair' | 'flame' | 'hex';

export interface StudioThemePalette {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  primary: string;
  accent: string;
  text: string;
}

export const STUDIO_PALETTES: StudioThemePalette[] = [
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    bgStart: '#0B0E14',
    bgEnd: '#1E2433',
    primary: '#F59E0B',
    accent: '#FDE68A',
    text: '#FFFFFF',
  },
  {
    id: 'crimson-carbon',
    name: 'Crimson Strike',
    bgStart: '#12090D',
    bgEnd: '#2B1119',
    primary: '#EF4444',
    accent: '#FCA5A5',
    text: '#FFFFFF',
  },
  {
    id: 'emerald-ops',
    name: 'Emerald Tactical',
    bgStart: '#071310',
    bgEnd: '#122922',
    primary: '#10B981',
    accent: '#A7F3D0',
    text: '#FFFFFF',
  },
  {
    id: 'ice-titanium',
    name: 'Ice Titanium',
    bgStart: '#09111E',
    bgEnd: '#172740',
    primary: '#38BDF8',
    accent: '#BAE6FD',
    text: '#FFFFFF',
  },
  {
    id: 'royal-violet',
    name: 'Royal Esports',
    bgStart: '#120C1F',
    bgEnd: '#251842',
    primary: '#A855F7',
    accent: '#E9D5FF',
    text: '#FFFFFF',
  },
];

export interface AvatarIdeaConcept {
  id: string;
  title: string;
  emblem: EmblemShape;
  paletteId: string;
  subtitle: string;
}

export const AVATAR_IDEA_CONCEPTS: AvatarIdeaConcept[] = [
  {
    id: 'idea-apex-crown',
    title: 'Royal VIP Crown PFP',
    emblem: 'crown',
    paletteId: 'obsidian-gold',
    subtitle: 'Clan Leaders & CS Custom Kings',
  },
  {
    id: 'idea-samurai-rush',
    title: 'Crimson Oni Rusher PFP',
    emblem: 'samurai',
    paletteId: 'crimson-carbon',
    subtitle: 'Aggressive M1887 & MP40 Players',
  },
  {
    id: 'idea-sniper-scope',
    title: 'Deadeye Crosshair Avatar',
    emblem: 'crosshair',
    paletteId: 'ice-titanium',
    subtitle: 'Double AWM & Marksman Specialists',
  },
  {
    id: 'idea-esports-shield',
    title: 'Tournament Crest Shield',
    emblem: 'shield',
    paletteId: 'emerald-ops',
    subtitle: 'Guilds, Clans & Esports Orgs',
  },
  {
    id: 'idea-phoenix-studio',
    title: 'Flame Creator Studio Icon',
    emblem: 'flame',
    paletteId: 'royal-violet',
    subtitle: 'YouTube & Instagram Gaming Channels',
  },
];

function drawEmblemPath(
  ctx: CanvasRenderingContext2D,
  emblem: EmblemShape,
  cx: number,
  cy: number,
  radius: number,
  primary: string,
  accent: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = primary;
  ctx.fillStyle = primary;
  ctx.lineWidth = Math.max(4, radius * 0.08);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Outer Crest Ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = primary;
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (emblem === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.72);
    ctx.lineTo(radius * 0.62, -radius * 0.45);
    ctx.lineTo(radius * 0.5, radius * 0.25);
    ctx.lineTo(0, radius * 0.78);
    ctx.lineTo(-radius * 0.5, radius * 0.25);
    ctx.lineTo(-radius * 0.62, -radius * 0.45);
    ctx.closePath();
    ctx.strokeStyle = primary;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.42);
    ctx.lineTo(radius * 0.26, radius * 0.16);
    ctx.lineTo(0, radius * 0.45);
    ctx.lineTo(-radius * 0.26, radius * 0.16);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();
  } else if (emblem === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-radius * 0.58, radius * 0.35);
    ctx.lineTo(-radius * 0.66, -radius * 0.28);
    ctx.lineTo(-radius * 0.28, radius * 0.02);
    ctx.lineTo(0, -radius * 0.52);
    ctx.lineTo(radius * 0.28, radius * 0.02);
    ctx.lineTo(radius * 0.66, -radius * 0.28);
    ctx.lineTo(radius * 0.58, radius * 0.35);
    ctx.closePath();
    ctx.fillStyle = primary;
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-radius * 0.58, radius * 0.44, radius * 1.16, radius * 0.14);
  } else if (emblem === 'crosshair') {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = primary;
    ctx.stroke();
    const lines: [number, number, number, number][] = [
      [0, -radius * 0.8, 0, -radius * 0.28],
      [0, radius * 0.28, 0, radius * 0.8],
      [-radius * 0.8, 0, -radius * 0.28, 0],
      [radius * 0.28, 0, radius * 0.8, 0],
    ];
    lines.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = accent;
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = primary;
    ctx.fill();
  } else if (emblem === 'samurai') {
    // Stylized V-Mask & Horns
    ctx.beginPath();
    ctx.moveTo(-radius * 0.65, -radius * 0.55);
    ctx.lineTo(-radius * 0.18, -radius * 0.12);
    ctx.lineTo(0, -radius * 0.35);
    ctx.lineTo(radius * 0.18, -radius * 0.12);
    ctx.lineTo(radius * 0.65, -radius * 0.55);
    ctx.lineTo(radius * 0.48, radius * 0.35);
    ctx.lineTo(0, radius * 0.68);
    ctx.lineTo(-radius * 0.48, radius * 0.35);
    ctx.closePath();
    ctx.strokeStyle = primary;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.35, -radius * 0.02);
    ctx.lineTo(-radius * 0.1, radius * 0.08);
    ctx.lineTo(-radius * 0.32, radius * 0.14);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(radius * 0.35, -radius * 0.02);
    ctx.lineTo(radius * 0.1, radius * 0.08);
    ctx.lineTo(radius * 0.32, radius * 0.14);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.72);
    ctx.quadraticCurveTo(radius * 0.58, -radius * 0.15, radius * 0.42, radius * 0.42);
    ctx.quadraticCurveTo(radius * 0.15, radius * 0.72, 0, radius * 0.72);
    ctx.quadraticCurveTo(-radius * 0.15, radius * 0.72, -radius * 0.42, radius * 0.42);
    ctx.quadraticCurveTo(-radius * 0.58, -radius * 0.15, 0, -radius * 0.72);
    ctx.fillStyle = primary;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.25);
    ctx.quadraticCurveTo(radius * 0.26, radius * 0.1, 0, radius * 0.58);
    ctx.quadraticCurveTo(-radius * 0.26, radius * 0.1, 0, -radius * 0.25);
    ctx.fillStyle = accent;
    ctx.fill();
  } else {
    // Hex Monogram
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const px = Math.cos(angle) * radius * 0.68;
      const py = Math.sin(angle) * radius * 0.68;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = primary;
    ctx.stroke();
  }

  ctx.restore();
}

export function downloadEsportsAvatarPng(params: {
  name: string;
  tag: string;
  emblem: EmblemShape;
  palette: StudioThemePalette;
}) {
  const size = 600;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, params.palette.bgStart);
  grad.addColorStop(1, params.palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Diagonal tactical stripes
  ctx.strokeStyle = params.palette.primary;
  ctx.globalAlpha = 0.08;
  ctx.lineWidth = 18;
  for (let i = -size; i < size * 2; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 240, size);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Frame border
  ctx.strokeStyle = params.palette.primary;
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  drawEmblemPath(
    ctx,
    params.emblem,
    size / 2,
    220,
    125,
    params.palette.primary,
    params.palette.accent
  );

  // Gaming Name
  ctx.fillStyle = params.palette.text;
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText((params.name || 'PRIME').toUpperCase().slice(0, 14), size / 2, 435);

  // Clan / Tag Subline
  ctx.fillStyle = params.palette.primary;
  ctx.font = 'bold 26px monospace';
  ctx.fillText((params.tag || 'TE PRIME').slice(0, 18), size / 2, 495);

  const link = document.createElement('a');
  link.download = `${(params.name || 'te-prime').toLowerCase().replace(/\s+/g, '-')}-avatar.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function downloadProfileBannerPng(params: {
  name: string;
  tag: string;
  roleLabel: string;
  deviceLabel: string;
  emblem: EmblemShape;
  palette: StudioThemePalette;
}) {
  const width = 1200;
  const height = 400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, params.palette.bgStart);
  grad.addColorStop(1, params.palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle grid
  ctx.strokeStyle = params.palette.primary;
  ctx.globalAlpha = 0.08;
  ctx.lineWidth = 2;
  for (let x = 0; x < width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Outer Frame
  ctx.strokeStyle = params.palette.primary;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  // Left Emblem
  drawEmblemPath(
    ctx,
    params.emblem,
    200,
    height / 2,
    115,
    params.palette.primary,
    params.palette.accent
  );

  // Right Typography Lockup
  ctx.textAlign = 'left';
  ctx.fillStyle = params.palette.primary;
  ctx.font = 'bold 24px monospace';
  ctx.fillText(
    `${params.tag || 'TE PRIME'}  ·  ${params.roleLabel.toUpperCase()}`,
    365,
    130
  );

  ctx.fillStyle = params.palette.text;
  ctx.font = 'bold 78px sans-serif';
  ctx.fillText((params.name || 'PRIME').toUpperCase().slice(0, 16), 365, 225);

  ctx.fillStyle = params.palette.accent;
  ctx.font = '500 26px sans-serif';
  ctx.fillText(params.deviceLabel || 'TE Prime Gaming · Pro Sensitivity Setup', 365, 290);

  const link = document.createElement('a');
  link.download = `${(params.name || 'te-prime').toLowerCase().replace(/\s+/g, '-')}-banner.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
