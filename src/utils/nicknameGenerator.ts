export interface NicknameStyle {
  id: string;
  name: string;
  sample: string;
  transform: (text: string) => string;
}

function mapAscii(
  input: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
  exceptions: Record<string, string> = {}
): string {
  return Array.from(input)
    .map((ch) => {
      if (exceptions[ch]) return exceptions[ch];
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCodePoint(upperStart + (code - 65));
      }
      if (code >= 97 && code <= 122) {
        return String.fromCodePoint(lowerStart + (code - 97));
      }
      if (digitStart !== undefined && code >= 48 && code <= 57) {
        return String.fromCodePoint(digitStart + (code - 48));
      }
      return ch;
    })
    .join('');
}

const SMALL_CAPS_MAP: Record<string, string> = {
  a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
  j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
  s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ',
};

const SUPERSCRIPT_MAP: Record<string, string> = {
  a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ',
  j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', q: 'ᵠ', r: 'ʳ',
  s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
  A: 'ᴬ', B: 'ᴮ', C: 'ᶜ', D: 'ᴰ', E: 'ᴱ', F: 'ᶠ', G: 'ᴳ', H: 'ᴴ', I: 'ᴵ',
  J: 'ᴶ', K: 'ᴷ', L: 'ᴸ', M: 'ᴹ', N: 'ᴺ', O: 'ᴼ', P: 'ᴾ', Q: 'ᵠ', R: 'ᴿ',
  S: 'ˢ', T: 'ᵀ', U: 'ᵁ', V: 'ⱽ', W: 'ᵂ', X: 'ˣ', Y: 'ʸ', Z: 'ᶻ',
};

export const NICKNAME_STYLES: NicknameStyle[] = [
  {
    id: 'bold-gothic',
    name: 'Bold Gothic',
    sample: '𝕻𝖗𝖎𝖒𝖊',
    transform: (t) => mapAscii(t, 0x1d56c, 0x1d586),
  },
  {
    id: 'gothic',
    name: 'Classic Fraktur',
    sample: '𝔓𝔯𝔦𝔪𝔢',
    transform: (t) =>
      mapAscii(t, 0x1d504, 0x1d51e, undefined, {
        C: 'ℭ',
        H: 'ℌ',
        I: 'ℑ',
        R: 'ℜ',
        Z: 'ℨ',
      }),
  },
  {
    id: 'small-caps',
    name: 'Pro Small Caps',
    sample: 'ᴘʀɪᴍᴇ',
    transform: (t) =>
      Array.from(t)
        .map((c) => SMALL_CAPS_MAP[c.toLowerCase()] ?? c)
        .join(''),
  },
  {
    id: 'bold-serif',
    name: 'Bold Serif',
    sample: '𝐏𝐫𝐢𝐦𝐞',
    transform: (t) => mapAscii(t, 0x1d400, 0x1d41a, 0x1d7ce),
  },
  {
    id: 'bold-italic',
    name: 'Sharp Italic',
    sample: '𝙋𝙧𝙞𝙢𝙚',
    transform: (t) => mapAscii(t, 0x1d63c, 0x1d656),
  },
  {
    id: 'script-bold',
    name: 'Royal Script',
    sample: '𝓟𝓻𝓲𝓶𝓮',
    transform: (t) => mapAscii(t, 0x1d4d0, 0x1d4ea),
  },
  {
    id: 'mono-tag',
    name: 'Esports Mono',
    sample: '𝙿𝚛𝚒𝚖𝚎',
    transform: (t) => mapAscii(t, 0x1d670, 0x1d68a, 0x1d7f6),
  },
  {
    id: 'mini-tag',
    name: 'Mini Guild Tag',
    sample: 'ᴾʳⁱᵐᵉ',
    transform: (t) =>
      Array.from(t)
        .map((c) => SUPERSCRIPT_MAP[c] ?? c)
        .join(''),
  },
];

export interface NicknameFrame {
  id: string;
  label: string;
  prefix: string;
  suffix: string;
}

export const NICKNAME_FRAMES: NicknameFrame[] = [
  { id: 'none', label: 'Clean', prefix: '', suffix: '' },
  { id: 'royal', label: 'Royal Crest', prefix: '꧁༺ ', suffix: ' ༻꧂' },
  { id: 'lord', label: 'King Crown', prefix: '亗 ', suffix: ' 亗' },
  { id: 'x-face', label: 'Pro ×͜×', prefix: '×͜× ', suffix: ' 么' },
  { id: 'storm', label: 'Breeze Tag', prefix: '༄༂', suffix: '༂࿐' },
  { id: 'star-tsu', label: 'Star ツ', prefix: '★ ', suffix: ' ツ' },
  { id: 'bolt', label: 'Thunder', prefix: '⚡ ', suffix: ' ⚡' },
  { id: 'skull', label: 'Rusher', prefix: '☠ ', suffix: ' ☠' },
];

export const PRO_SYMBOLS = [
  '么',
  '亗',
  'ツ',
  '×͜×',
  '★',
  '⚡',
  '☠',
  '☂',
  '',
  '✿',
  'ᴳᵒᵈ',
  'ᵀᴱ',
  '々',
  '࿐',
  'ɪɴᴅ',
  'ㅤ',
];

export function buildFormattedNickname(
  rawName: string,
  styleId: string,
  frameId: string,
  useInvisibleSpace: boolean
): string {
  const trimmed = rawName.trim() || 'Prime';
  const normalized = useInvisibleSpace ? trimmed.replace(/\s+/g, 'ㅤ') : trimmed;
  const style = NICKNAME_STYLES.find((s) => s.id === styleId) ?? NICKNAME_STYLES[0];
  const frame = NICKNAME_FRAMES.find((f) => f.id === frameId) ?? NICKNAME_FRAMES[0];

  const styled = style.transform(normalized);
  const pre = useInvisibleSpace ? frame.prefix.replace(/ /g, 'ㅤ') : frame.prefix;
  const suf = useInvisibleSpace ? frame.suffix.replace(/ /g, 'ㅤ') : frame.suffix;
  return `${pre}${styled}${suf}`;
}
