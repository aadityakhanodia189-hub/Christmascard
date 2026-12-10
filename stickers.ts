export type StickerCategory = 'botanical' | 'ornaments' | 'winter' | 'stamps';

export interface StickerDefinition {
  id: string;
  name: string;
  category: StickerCategory;
  svg: string;
}

export const STICKER_CATEGORIES: { id: 'all' | StickerCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'botanical', label: 'Botanicals' },
  { id: 'ornaments', label: 'Ornaments' },
  { id: 'winter', label: 'Winter' },
  { id: 'stamps', label: 'Stamps & Seals' },
];

export const STICKER_LIBRARY: StickerDefinition[] = [
  {
    id: 'holly-sprig',
    name: 'Holly Sprig',
    category: 'botanical',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M58 66 C42 46 22 44 14 54 C22 60 22 72 16 80 C30 82 44 78 58 66Z" fill="#23573D" stroke="#D8B672" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 66 C74 44 96 36 106 44 C98 54 102 68 108 74 C92 78 76 76 58 66Z" fill="#1C4631" stroke="#D8B672" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 66 C56 44 64 26 76 18 C78 30 86 38 94 42 C82 54 70 60 58 66Z" fill="#2B6749" stroke="#D8B672" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22 66 L56 66 M60 64 L96 58 M60 62 L76 30" stroke="#D8B672" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
      <circle cx="54" cy="68" r="8" fill="#B52B2B" stroke="#781818" stroke-width="1.5"/>
      <circle cx="66" cy="70" r="8.5" fill="#C93333" stroke="#781818" stroke-width="1.5"/>
      <circle cx="60" cy="58" r="7.5" fill="#A62222" stroke="#781818" stroke-width="1.5"/>
      <circle cx="51.5" cy="65.5" r="2" fill="#F9D5D5" opacity="0.8"/>
      <circle cx="63.5" cy="67.5" r="2.2" fill="#F9D5D5" opacity="0.8"/>
      <circle cx="58" cy="55.5" r="1.8" fill="#F9D5D5" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'north-star',
    name: 'North Star',
    category: 'winter',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M60 8 L67 48 L108 60 L67 72 L60 112 L53 72 L12 60 L53 48 Z" fill="#E3C178" stroke="#9E7932" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M60 28 L64 53 L88 60 L64 67 L60 92 L56 67 L32 60 L56 53 Z" fill="#FFF4D4"/>
      <path d="M32 32 L54 54 M88 32 L66 54 M32 88 L54 66 M88 88 L66 66" stroke="#E3C178" stroke-width="2" stroke-linecap="round"/>
      <circle cx="32" cy="32" r="2.5" fill="#F8E7B8"/>
      <circle cx="88" cy="32" r="2.5" fill="#F8E7B8"/>
      <circle cx="32" cy="88" r="2.5" fill="#F8E7B8"/>
      <circle cx="88" cy="88" r="2.5" fill="#F8E7B8"/>
    </svg>`,
  },
  {
    id: 'wax-seal',
    name: 'Noel Wax Seal',
    category: 'stamps',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M60 10 C75 9 88 15 98 24 C108 33 111 47 109 62 C108 77 103 91 91 100 C79 109 64 112 49 109 C34 107 20 98 14 84 C8 70 9 53 15 39 C21 25 32 16 45 12 C50 11 55 10 60 10Z" fill="#9E2424"/>
      <circle cx="60" cy="60" r="41" fill="#B22A2A" stroke="#7A1818" stroke-width="3"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="#E0B679" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>
      <path d="M60 33 L64 53 L82 60 L64 67 L60 87 L56 67 L38 60 L56 53 Z" fill="#E8C688"/>
      <circle cx="60" cy="60" r="5" fill="#9E2424"/>
    </svg>`,
  },
  {
    id: 'pine-tree',
    name: 'Vintage Pine',
    category: 'botanical',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="53" y="92" width="14" height="18" rx="2" fill="#6F4B32"/>
      <path d="M60 18 L86 48 L74 48 L94 72 L79 72 L100 96 L20 96 L41 72 L26 72 L46 48 L34 48 Z" fill="#1F513A" stroke="#D9B978" stroke-width="2" stroke-linejoin="round"/>
      <path d="M60 10 L63 17 L70 18 L64 23 L66 30 L60 26 L54 30 L56 23 L50 18 L57 17 Z" fill="#E6C374"/>
      <circle cx="52" cy="54" r="3.5" fill="#D24136"/>
      <circle cx="70" cy="64" r="3.5" fill="#E6C374"/>
      <circle cx="46" cy="80" r="3.5" fill="#E6C374"/>
      <circle cx="66" cy="84" r="3.5" fill="#D24136"/>
      <circle cx="78" cy="82" r="3" fill="#F8F2E4"/>
    </svg>`,
  },
  {
    id: 'glass-ornament',
    name: 'Gilded Bauble',
    category: 'ornaments',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M55 14 C55 9 65 9 65 14 L65 22 L55 22 Z" stroke="#D8B36C" stroke-width="3" fill="none"/>
      <rect x="50" y="21" width="20" height="10" rx="2" fill="#D8B36C" stroke="#8C6B2D" stroke-width="1.5"/>
      <circle cx="60" cy="68" r="38" fill="#A8242B" stroke="#D8B36C" stroke-width="2.5"/>
      <path d="M25 60 Q60 76 95 60" stroke="#E5C687" stroke-width="2.5" fill="none"/>
      <path d="M25 76 Q60 92 95 76" stroke="#E5C687" stroke-width="1.8" fill="none" stroke-dasharray="4 4"/>
      <path d="M44 43 Q48 37 56 36" stroke="#F9DFDE" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <circle cx="60" cy="68" r="4" fill="#E5C687"/>
      <circle cx="42" cy="63" r="3" fill="#E5C687"/>
      <circle cx="78" cy="63" r="3" fill="#E5C687"/>
    </svg>`,
  },
  {
    id: 'snowflake',
    name: 'Frost Crystal',
    category: 'winter',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <g stroke="#E9F2F8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="60" y1="12" x2="60" y2="108"/>
        <line x1="18" y1="36" x2="102" y2="84"/>
        <line x1="102" y1="36" x2="18" y2="84"/>
        <path d="M50 24 L60 34 L70 24"/>
        <path d="M50 96 L60 86 L70 96"/>
        <path d="M24 49 L36 46 L34 34"/>
        <path d="M96 71 L84 74 L86 86"/>
        <path d="M86 34 L84 46 L96 49"/>
        <path d="M34 86 L36 74 L24 71"/>
      </g>
      <circle cx="60" cy="60" r="8" fill="#B9D4E6" stroke="#FFFFFF" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'ribbon-bow',
    name: 'Velvet Bow',
    category: 'ornaments',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M56 58 L32 104 L46 98 L54 108 L62 62 Z" fill="#9A1F26" stroke="#DFBD7F" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M64 58 L88 104 L74 98 L66 108 L58 62 Z" fill="#B1272F" stroke="#DFBD7F" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M56 52 C38 28 14 30 14 48 C14 66 38 68 56 56 Z" fill="#B92A32" stroke="#DFBD7F" stroke-width="2"/>
      <path d="M64 52 C82 28 106 30 106 48 C106 66 82 68 64 56 Z" fill="#B92A32" stroke="#DFBD7F" stroke-width="2"/>
      <path d="M24 48 C30 42 42 46 52 53 M96 48 C90 42 78 46 68 53" stroke="#7A141A" stroke-width="2" stroke-linecap="round"/>
      <rect x="52" y="45" width="16" height="18" rx="6" fill="#C9343D" stroke="#DFBD7F" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'holiday-wreath',
    name: 'Botanical Wreath',
    category: 'botanical',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="36" stroke="#1E4D36" stroke-width="16"/>
      <circle cx="60" cy="60" r="36" stroke="#2D6A4A" stroke-width="10" stroke-dasharray="14 8"/>
      <circle cx="60" cy="60" r="36" stroke="#D7B570" stroke-width="1.6" stroke-dasharray="4 12"/>
      <circle cx="60" cy="24" r="4" fill="#C52E2E"/>
      <circle cx="88" cy="38" r="4" fill="#C52E2E"/>
      <circle cx="94" cy="70" r="4" fill="#E3C178"/>
      <circle cx="32" cy="38" r="4" fill="#E3C178"/>
      <circle cx="26" cy="70" r="4" fill="#C52E2E"/>
      <path d="M52 94 L42 110 L52 106 L58 112 L60 96 Z" fill="#A62329"/>
      <path d="M68 94 L78 110 L68 106 L62 112 L60 96 Z" fill="#B92B32"/>
      <circle cx="60" cy="94" r="6" fill="#C9333A" stroke="#DFBD7F" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: 'brass-bells',
    name: 'Brass Bells',
    category: 'ornaments',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <g transform="rotate(-16 48 64)">
        <path d="M48 30 C34 30 28 48 24 72 L72 72 C68 48 62 30 48 30 Z" fill="#D9B266" stroke="#856224" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="48" cy="72" rx="24" ry="5" fill="#B48A3B" stroke="#856224" stroke-width="1.5"/>
        <circle cx="48" cy="79" r="5" fill="#856224"/>
      </g>
      <g transform="rotate(18 74 68)">
        <path d="M74 34 C60 34 54 52 50 76 L98 76 C94 52 88 34 74 34 Z" fill="#E6C37C" stroke="#856224" stroke-width="2" stroke-linejoin="round"/>
        <ellipse cx="74" cy="76" rx="24" ry="5" fill="#BF9545" stroke="#856224" stroke-width="1.5"/>
        <circle cx="74" cy="83" r="5" fill="#856224"/>
      </g>
      <path d="M46 28 C34 18 22 24 26 36 C32 42 46 38 56 32 Z" fill="#B2282F" stroke="#F0D7A7" stroke-width="1.4"/>
      <path d="M68 28 C80 18 92 24 88 36 C82 42 68 38 58 32 Z" fill="#B2282F" stroke="#F0D7A7" stroke-width="1.4"/>
      <circle cx="57" cy="31" r="6" fill="#C9333B" stroke="#F0D7A7" stroke-width="1.4"/>
    </svg>`,
  },
  {
    id: 'candy-cane',
    name: 'Peppermint Cane',
    category: 'ornaments',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M42 44 C42 22 78 22 78 44 L78 102 C78 108 66 108 66 102 L66 44 C66 34 54 34 54 44 C54 50 42 50 42 44 Z" fill="#FAF6F0" stroke="#7A1E22" stroke-width="2"/>
      <path d="M43 37 L55 43 M53 26 L61 36 M68 26 L77 36 M66 49 L78 55 M66 64 L78 70 M66 79 L78 85 M66 94 L78 100" stroke="#C22B32" stroke-width="6" stroke-linecap="butt"/>
      <path d="M42 44 C42 22 78 22 78 44 L78 102 C78 108 66 108 66 102 L66 44 C66 34 54 34 54 44 C54 50 42 50 42 44 Z" fill="none" stroke="#871F24" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'gingerbread',
    name: 'Gingerbread',
    category: 'ornaments',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="32" r="18" fill="#A9693B" stroke="#6E3F1D" stroke-width="2"/>
      <path d="M38 52 L22 60 C17 62 19 72 26 70 L42 64 L40 82 L32 102 C30 108 40 112 44 106 L55 88 L65 88 L76 106 C80 112 90 108 88 102 L80 82 L78 64 L94 70 C101 72 103 62 98 60 L82 52 C74 48 46 48 38 52 Z" fill="#A9693B" stroke="#6E3F1D" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="53" cy="29" r="2.5" fill="#FFF9F0"/>
      <circle cx="67" cy="29" r="2.5" fill="#FFF9F0"/>
      <path d="M53 38 Q60 44 67 38" stroke="#FFF9F0" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <circle cx="60" cy="62" r="3.5" fill="#C83434"/>
      <circle cx="60" cy="74" r="3.5" fill="#296645"/>
      <path d="M28 60 L33 67 M92 60 L87 67 M35 96 L44 99 M85 96 L76 99" stroke="#FFF9F0" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'reindeer',
    name: 'Gilded Stag',
    category: 'winter',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M52 38 C52 24 44 18 38 14 M46 25 L40 28 M56 36 C60 22 68 18 74 14 M62 24 L68 27" stroke="#DFBC76" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M44 46 L52 38 L66 42 L60 54 L64 66 C74 64 86 64 94 72 L96 82 L90 106 L82 106 L84 84 L58 84 L52 106 L44 106 L48 76 L46 56 L32 54 L34 46 Z" fill="#DFBC76" stroke="#8C6828" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="46" cy="48" r="2" fill="#2A1D0D"/>
    </svg>`,
  },
  {
    id: 'winter-mugs',
    name: 'Spiced Cocoa',
    category: 'winter',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M44 26 Q40 34 44 40 M58 22 Q54 30 58 38 M72 26 Q68 34 72 40" stroke="#F0E7D8" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
      <path d="M30 48 L82 48 L78 96 C77 102 72 106 66 106 L46 106 C40 106 35 102 34 96 Z" fill="#9E272B" stroke="#E2C282" stroke-width="2"/>
      <path d="M82 56 C96 56 98 84 80 86" stroke="#E2C282" stroke-width="5" stroke-linecap="round" fill="none"/>
      <ellipse cx="56" cy="48" rx="26" ry="6" fill="#5A331C" stroke="#E2C282" stroke-width="1.5"/>
      <rect x="44" y="42" width="10" height="8" rx="3" fill="#FFFDF8"/>
      <rect x="57" y="43" width="10" height="7" rx="3" fill="#FFFDF8"/>
      <path d="M36 74 L76 74" stroke="#E2C282" stroke-width="2" stroke-dasharray="4 4"/>
    </svg>`,
  },
  {
    id: 'postage-stamp',
    name: 'North Pole Post',
    category: 'stamps',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="14" y="14" width="92" height="92" rx="4" fill="#F8F3E8" stroke="#8C2A2A" stroke-width="2.5" stroke-dasharray="6 4"/>
      <rect x="22" y="22" width="76" height="76" fill="#183A2C" stroke="#D7B570" stroke-width="1.5"/>
      <path d="M60 34 L74 56 L66 56 L78 74 L42 74 L54 56 L46 56 Z" fill="#D7B570"/>
      <text x="60" y="90" text-anchor="middle" font-family="Georgia, serif" font-size="10" letter-spacing="2" fill="#F8F3E8">NOEL POST</text>
    </svg>`,
  },
  {
    id: 'postmark-2026',
    name: '2026 Postmark',
    category: 'stamps',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="46" stroke="#D8B36C" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="38" stroke="#D8B36C" stroke-width="1.2" stroke-dasharray="3 3"/>
      <line x1="22" y1="47" x2="98" y2="47" stroke="#D8B36C" stroke-width="1.4"/>
      <line x1="22" y1="73" x2="98" y2="73" stroke="#D8B36C" stroke-width="1.4"/>
      <text x="60" y="40" text-anchor="middle" font-family="Georgia, serif" font-size="10" letter-spacing="2" fill="#D8B36C">DEC 25</text>
      <text x="60" y="65" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="bold" letter-spacing="2" fill="#D8B36C">2026</text>
      <text x="60" y="88" text-anchor="middle" font-family="Georgia, serif" font-size="9" letter-spacing="1.8" fill="#D8B36C">WITH LOVE</text>
    </svg>`,
  },
  {
    id: 'mistletoe',
    name: 'Mistletoe',
    category: 'botanical',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <path d="M60 14 L60 58" stroke="#D7B570" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 56 C44 58 28 70 22 86 C36 86 50 76 60 58 Z" fill="#2A6146" stroke="#D7B570" stroke-width="1.5"/>
      <path d="M60 56 C76 58 92 70 98 86 C84 86 70 76 60 58 Z" fill="#23543C" stroke="#D7B570" stroke-width="1.5"/>
      <path d="M60 58 C50 72 46 88 52 104 C62 92 64 76 60 58 Z" fill="#327051" stroke="#D7B570" stroke-width="1.5"/>
      <path d="M60 58 C70 72 74 88 68 104 C58 92 56 76 60 58 Z" fill="#1E4A34" stroke="#D7B570" stroke-width="1.5"/>
      <circle cx="52" cy="70" r="5" fill="#F8F6F0" stroke="#C5C0B5" stroke-width="1.2"/>
      <circle cx="68" cy="70" r="5" fill="#F8F6F0" stroke="#C5C0B5" stroke-width="1.2"/>
      <circle cx="60" cy="78" r="5.5" fill="#FFFFFF" stroke="#C5C0B5" stroke-width="1.2"/>
      <path d="M48 28 C40 20 34 26 42 34 L60 32 L78 34 C86 26 80 20 72 28 L60 32 Z" fill="#B52B2B" stroke="#DFBD7F" stroke-width="1.3"/>
    </svg>`,
  },
];

export function getStickerById(id: string): StickerDefinition | undefined {
  return STICKER_LIBRARY.find((s) => s.id === id);
}

const dataUriCache = new Map<string, string>();

export function getStickerDataUri(id: string): string {
  const cached = dataUriCache.get(id);
  if (cached) return cached;
  const def = getStickerById(id);
  if (!def) return '';
  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(def.svg)}`;
  dataUriCache.set(id, encoded);
  return encoded;
}
