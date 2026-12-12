import {
  ALL_RAM_OPTIONS,
  ALL_STORAGE_OPTIONS,
  DeviceTier,
  PHONE_DATABASE,
  PhoneSpec,
} from '../data/phones';

export interface ParsedPhoneDetails {
  phone: PhoneSpec;
  ramGb: number;
  storageGb: number;
  detectedSummary: string;
}

export function parsePhoneDetailsText(rawText: string): ParsedPhoneDetails | null {
  const text = rawText.trim();
  if (text.length < 2) return null;

  const lower = text
    .toLowerCase()
    .replace(/\bnado\b/g, 'narzo')
    .replace(/\bcv\b/g, 'civi')
    .replace(/\bnote c\b/g, 'nord ce')
    .replace(/\bnote n\b/g, 'nord n')
    .replace(/\bcommon\b/g, 'camon')
    .replace(/\brazor\b/g, 'razr')
    .replace(/\bhonour\b/g, 'honor')
    .replace(/\bthink\s+phone\b/g, 'thinkphone')
    .replace(/\biq\b/g, 'iqoo');

  // 1. Try matching a known phone model from database
  let matchedPhone: PhoneSpec | undefined;
  let bestScore = 0;

  for (const phone of PHONE_DATABASE) {
    const full = `${phone.brand} ${phone.model}`.toLowerCase();
    const modelOnly = phone.model.toLowerCase();
    if (lower.includes(modelOnly) || lower.includes(full)) {
      if (modelOnly.length > bestScore) {
        bestScore = modelOnly.length;
        matchedPhone = phone;
      }
    } else {
      const tokens = modelOnly.split(/\s+/).filter((t) => t.length >= 2);
      const hits = tokens.filter((t) => lower.includes(t)).length;
      if (hits >= 2 && hits * 10 > bestScore) {
        bestScore = hits * 10;
        matchedPhone = phone;
      }
    }
  }

  // 2. Parse explicit RAM + Storage slash pattern like "6/128" or "8/256"
  let parsedRam: number | undefined;
  let parsedStorage: number | undefined;

  const slashMatch = lower.match(/\b(2|3|4|6|8|12|16|18|24)\s*\/\s*(32|64|128|256|512|1024)\b/);
  if (slashMatch) {
    parsedRam = Number(slashMatch[1]);
    parsedStorage = Number(slashMatch[2]);
  }

  // Parse explicit RAM mentions like "8gb ram", "24 gb", "ram 4"
  if (!parsedRam) {
    const ramMatch =
      lower.match(/\b(2|3|4|6|8|12|16|18|24)\s*gb\s*ram\b/) ||
      lower.match(/\bram\s*[:\-]?\s*(2|3|4|6|8|12|16|18|24)\s*(?:gb)?\b/) ||
      lower.match(/\b(2|3|4|6|8|12|16|18|24)\s*gb\b/);
    if (ramMatch) {
      parsedRam = Number(ramMatch[1]);
    }
  }

  // Parse explicit Storage mentions like "128gb", "256 gb storage", "1tb"
  if (!parsedStorage) {
    if (/\b1\s*tb\b/.test(lower)) {
      parsedStorage = 1024;
    } else {
      const storageMatch =
        lower.match(/\b(32|64|128|256|512)\s*(?:gb)?\s*(?:storage|rom)?\b/) ||
        lower.match(/\b(?:storage|rom)\s*[:\-]?\s*(32|64|128|256|512)\s*(?:gb)?\b/);
      if (storageMatch) {
        parsedStorage = Number(storageMatch[1]);
      }
    }
  }

  // 3. Parse explicit Refresh Rate (Hz)
  const hzMatch = lower.match(/\b(60|90|120|144|165)\s*hz\b/);
  const parsedHz = hzMatch ? (Number(hzMatch[1]) as 60 | 90 | 120 | 144 | 165) : undefined;

  // 4. Detect OS & Brand if custom phone
  const isIos = /\b(iphone|ipad|ios|apple)\b/.test(lower);

  if (matchedPhone) {
    const finalRam = parsedRam ?? matchedPhone.defaultRam;
    const finalStorage = parsedStorage ?? matchedPhone.defaultStorage;
    const finalPhone: PhoneSpec = parsedHz
      ? { ...matchedPhone, refreshRate: parsedHz }
      : matchedPhone;

    return {
      phone: finalPhone,
      ramGb: finalRam,
      storageGb: finalStorage,
      detectedSummary: `${finalPhone.brand} ${finalPhone.model} · ${finalRam} GB RAM · ${
        finalStorage >= 1024 ? '1 TB' : `${finalStorage} GB`
      } · ${finalPhone.refreshRate}Hz`,
    };
  }

  // Custom phone build from user's detail text
  const knownBrands = [
    'Apple',
    'iPhone',
    'Samsung',
    'Vivo',
    'OnePlus',
    'Redmi',
    'OPPO',
    'Motorola',
    'Moto',
    'Realme',
    'Xiaomi',
    'POCO',
    'iQOO',
    'Infinix',
    'Google',
    'Pixel',
    'Nothing',
    'Tecno',
    'Techno',
    'Huawei',
    'Honor',
    'Nokia',
    'Sony',
    'ASUS',
    'ROG',
    'Lenovo',
    'ZTE',
    'Nubia',
    'Zubia',
    'RedMagic',
    'Lava',
    'Laava',
    'Micromax',
    'Karbonn',
    'Carbon',
    'Jio',
    'Itel',
    'Celkon',
    'Intex',
    'Spice',
    'Yu',
    'Swipe',
    'Fairphone',
    'TCL',
    'Alcatel',
    'Sharp',
    'Panasonic',
    'Fasonic',
    'Kyocera',
    'Doogee',
    'Duge',
    'Ulefone',
    'Blackview',
    'Oukitel',
    'AGM',
    'Cat',
    'Vertu',
    'Razer',
  ];

  const foundBrand =
    knownBrands.find((b) => lower.includes(b.toLowerCase())) ?? (isIos ? 'Apple' : 'Custom');

  // Clean model title by stripping spec tokens
  const cleanModel = text
    .replace(/\b(2|3|4|6|8|12|16|18|24)\s*\/\s*(32|64|128|256|512|1024)\b/gi, '')
    .replace(/\b(2|3|4|6|8|12|16|18|24)\s*gb\s*(ram)?\b/gi, '')
    .replace(/\b(32|64|128|256|512)\s*gb\s*(storage|rom)?\b/gi, '')
    .replace(/\b1\s*tb\b/gi, '')
    .replace(/\b(60|90|120|144|165)\s*hz\b/gi, '')
    .replace(/\b(ram|storage|rom)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const finalRam = parsedRam ?? (isIos ? 6 : 6);
  const finalStorage = parsedStorage ?? 128;
  const finalHz: 60 | 90 | 120 | 144 | 165 =
    parsedHz ?? (finalRam >= 12 ? 120 : finalRam >= 6 ? 90 : 60);

  const tier: DeviceTier =
    finalRam >= 12 || finalHz >= 144
      ? 'Flagship'
      : finalRam >= 6 || finalHz >= 90
      ? 'Midrange'
      : 'Budget';

  const brandAliases: Record<string, string> = {
    iPhone: 'Apple',
    Pixel: 'Google',
    Moto: 'Motorola',
    ROG: 'ASUS',
    Techno: 'Tecno',
    ZTE: 'ZTE / Nubia',
    Nubia: 'ZTE / Nubia',
    Zubia: 'ZTE / Nubia',
    RedMagic: 'ZTE / Nubia',
    Laava: 'Lava',
    Carbon: 'Karbonn',
    Fasonic: 'Panasonic',
    Duge: 'Doogee',
  };

  const displayBrand = brandAliases[foundBrand] ?? foundBrand;

  const modelName =
    cleanModel.length >= 2
      ? cleanModel.replace(new RegExp(`^${foundBrand}\\s*`, 'i'), '').trim() || cleanModel
      : `${displayBrand} Gaming Phone`;

  const customPhone: PhoneSpec = {
    id: `auto-${Date.now()}`,
    brand: displayBrand as PhoneSpec['brand'],
    model: modelName,
    chipset: isIos ? 'Apple Silicon' : `${finalRam}GB Gaming Processor`,
    gpu: isIos ? 'Apple GPU' : finalRam >= 12 ? 'Adreno / Flagship GPU' : 'Mali / Adreno GPU',
    refreshRate: finalHz,
    touchSampling: finalHz >= 120 ? 240 : 180,
    screenInches: isIos ? 6.1 : 6.67,
    resolution: finalHz >= 120 ? 'FHD+ AMOLED' : 'FHD+ Display',
    ramOptions: ALL_RAM_OPTIONS,
    storageOptions: ALL_STORAGE_OPTIONS,
    defaultRam: finalRam,
    defaultStorage: finalStorage,
    tier,
    os: isIos ? 'iOS' : 'Android',
  };

  return {
    phone: customPhone,
    ramGb: finalRam,
    storageGb: finalStorage,
    detectedSummary: `${customPhone.brand} ${customPhone.model} · ${finalRam} GB RAM · ${
      finalStorage >= 1024 ? '1 TB' : `${finalStorage} GB`
    } · ${customPhone.refreshRate}Hz`,
  };
}
