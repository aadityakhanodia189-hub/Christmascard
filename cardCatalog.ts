import type {
  CardState,
  CardTemplateConfig,
  CardThemeConfig,
  CuratedPhoto,
  WishPreset,
} from '../types/card';

export const THEME_IMAGES = {
  candlelitSpruce: '/src/assets/images/theme_candlelit_spruce_1796875233138.jpg',
  snowyCabin: '/src/assets/images/theme_snowy_cabin_1796875227866.jpg',
  gildedBotanical: '/src/assets/images/theme_gilded_botanical_1796875228963.jpg',
} as const;

export const CURATED_PHOTOS: CuratedPhoto[] = [
  {
    id: 'winter-hearth',
    title: 'Winter Hearth',
    src: '/src/assets/images/photo_winter_hearth_1796875230458.jpg',
    caption: 'Warm evenings by the fire',
  },
  {
    id: 'snowy-pine-walk',
    title: 'Alpine Pines',
    src: '/src/assets/images/photo_snowy_pine_walk_1796875310048.jpg',
    caption: 'Golden light through the snow',
  },
  {
    id: 'holiday-table',
    title: 'Candlelit Table',
    src: '/src/assets/images/photo_holiday_table_1796875233923.jpg',
    caption: 'Gathered around the holiday table',
  },
];

export const CARD_TEMPLATES: CardTemplateConfig[] = [
  {
    id: 'arch',
    name: 'Editorial Arch',
    summary: 'Arched portrait frame above classic serif lettering',
    supportsPhoto: true,
    defaultFrame: 'arch',
  },
  {
    id: 'postcard',
    name: 'Winter Postcard',
    summary: 'Split stationery spread with postage detail & note',
    supportsPhoto: true,
    defaultFrame: 'rounded',
  },
  {
    id: 'keepsake',
    name: 'Full-Bleed Keepsake',
    summary: 'Edge-to-edge photo with soft contrast veil & type',
    supportsPhoto: true,
    defaultFrame: 'default',
  },
  {
    id: 'polaroid',
    name: 'Holiday Instant',
    summary: 'Tilted matte photo print with caption & warm note',
    supportsPhoto: true,
    defaultFrame: 'polaroid',
  },
  {
    id: 'letterpress',
    name: 'Classic Letterpress',
    summary: 'Pure typographic stationery with botanical frame',
    supportsPhoto: false,
    defaultFrame: 'default',
  },
  {
    id: 'medallion',
    name: 'Snowglobe Medallion',
    summary: 'Circular vignette framed by fine winter starlight',
    supportsPhoto: true,
    defaultFrame: 'circle',
  },
];

export const CARD_THEMES: CardThemeConfig[] = [
  {
    id: 'midnight-pine',
    name: 'Midnight Pine',
    category: 'paper',
    isDark: true,
    bg: '#132D23',
    bgGradient: 'linear-gradient(155deg, #193A2E 0%, #0E221A 100%)',
    surface: '#1D4134',
    textPrimary: '#F6F1E7',
    textSecondary: '#C8D4CD',
    accent: '#D6B26E',
    border: 'rgba(214, 178, 110, 0.42)',
  },
  {
    id: 'winter-alabaster',
    name: 'Cotton Alabaster',
    category: 'paper',
    isDark: false,
    bg: '#F8F5EE',
    bgGradient: 'linear-gradient(160deg, #FCFBF8 0%, #F1ECE1 100%)',
    surface: '#FFFFFF',
    textPrimary: '#1A241E',
    textSecondary: '#4E5B53',
    accent: '#8E2828',
    border: 'rgba(26, 36, 30, 0.16)',
  },
  {
    id: 'burgundy-velvet',
    name: 'Burgundy Velvet',
    category: 'paper',
    isDark: true,
    bg: '#4A131C',
    bgGradient: 'linear-gradient(155deg, #5E1B26 0%, #370D14 100%)',
    surface: '#611D28',
    textPrimary: '#FBF5EE',
    textSecondary: '#E2C9C5',
    accent: '#DFBC7A',
    border: 'rgba(223, 188, 122, 0.4)',
  },
  {
    id: 'nordic-frost',
    name: 'Nordic Frost',
    category: 'paper',
    isDark: false,
    bg: '#EAF0F4',
    bgGradient: 'linear-gradient(160deg, #F4F7FA 0%, #DFEAEE 100%)',
    surface: '#FFFFFF',
    textPrimary: '#152736',
    textSecondary: '#4B6273',
    accent: '#2B5B78',
    border: 'rgba(21, 39, 54, 0.16)',
  },
  {
    id: 'starlit-indigo',
    name: 'Starlit Indigo',
    category: 'paper',
    isDark: true,
    bg: '#131C33',
    bgGradient: 'linear-gradient(155deg, #1B2848 0%, #0D1426 100%)',
    surface: '#1F2D4F',
    textPrimary: '#F5F4F0',
    textSecondary: '#C2CCE0',
    accent: '#E2C585',
    border: 'rgba(226, 197, 133, 0.36)',
  },
  {
    id: 'candlelit-spruce',
    name: 'Candlelit Spruce',
    category: 'photographic',
    isDark: true,
    bg: '#0E1713',
    bgGradient: 'linear-gradient(180deg, rgba(10,18,14,0.45) 0%, rgba(10,18,14,0.72) 100%)',
    surface: 'rgba(18, 30, 24, 0.72)',
    textPrimary: '#FAF6EE',
    textSecondary: '#DDD6C9',
    accent: '#E6C27A',
    border: 'rgba(230, 194, 122, 0.45)',
    backgroundImage: THEME_IMAGES.candlelitSpruce,
    imageScale: 1.02,
    scrim: 'linear-gradient(180deg, rgba(8,14,11,0.38) 0%, rgba(8,14,11,0.52) 55%, rgba(8,14,11,0.78) 100%)',
  },
  {
    id: 'snowy-cabin',
    name: 'Twilight Snowfall',
    category: 'photographic',
    isDark: true,
    bg: '#182A40',
    bgGradient: 'linear-gradient(180deg, rgba(16,28,44,0.4) 0%, rgba(16,28,44,0.72) 100%)',
    surface: 'rgba(20, 35, 54, 0.7)',
    textPrimary: '#F9FAFB',
    textSecondary: '#D8E3EE',
    accent: '#F0D090',
    border: 'rgba(255, 255, 255, 0.35)',
    backgroundImage: THEME_IMAGES.snowyCabin,
    imageScale: 1.02,
    scrim: 'linear-gradient(180deg, rgba(15,27,43,0.42) 0%, rgba(15,27,43,0.48) 50%, rgba(15,27,43,0.76) 100%)',
  },
  {
    id: 'gilded-botanical',
    name: 'Gilded Botanical',
    category: 'photographic',
    isDark: true,
    bg: '#1B2524',
    bgGradient: 'linear-gradient(180deg, rgba(20,28,27,0.35) 0%, rgba(20,28,27,0.55) 100%)',
    surface: 'rgba(27, 37, 36, 0.78)',
    textPrimary: '#F7F3EA',
    textSecondary: '#D3D7D3',
    accent: '#D8B16D',
    border: 'rgba(216, 177, 109, 0.4)',
    backgroundImage: THEME_IMAGES.gildedBotanical,
    imageScale: 1.15,
    scrim: 'radial-gradient(circle at center, rgba(22,31,30,0.52) 0%, rgba(16,24,23,0.28) 70%, rgba(16,24,23,0.45) 100%)',
  },
];

export const WISH_PRESETS: WishPreset[] = [
  {
    id: 'warm-hearth',
    label: 'Warm & Classic',
    greeting: 'Merry Christmas',
    wish: 'May your home be filled with the quiet magic of the season, warm gatherings around the table, and bright beginnings in the year ahead.',
  },
  {
    id: 'poetic-winter',
    label: 'Poetic Winter',
    greeting: 'Peace & Joy',
    wish: 'Wishing you slow snow-lit mornings, lingering laughter with the people you love most, and every gentle wonder winter brings.',
  },
  {
    id: 'family-update',
    label: 'From Our Home',
    greeting: "Season's Greetings",
    wish: 'Sending warmest wishes from our home to yours this Christmas. Grateful for every shared memory this year and looking forward to many more.',
  },
  {
    id: 'short-sweet',
    label: 'Short & Sweet',
    greeting: 'Happy Holidays',
    wish: 'Wishing you comfort, joy, and a wonderfully bright holiday season filled with good cheer.',
  },
  {
    id: 'new-year',
    label: 'Christmas & New Year',
    greeting: 'Joyeux Noel',
    wish: 'May the wonder of Christmas linger long into a peaceful, prosperous, and deeply joyful New Year.',
  },
];

export const ACCENT_SWATCHES = [
  { label: 'Theme Default', value: null },
  { label: 'Champagne Gold', value: '#D6B26E' },
  { label: 'Cranberry', value: '#9F2B2B' },
  { label: 'Evergreen', value: '#1D4D3A' },
  { label: 'Winter Frost', value: '#B9D2E4' },
  { label: 'Ivory Cream', value: '#F5EFE2' },
];

export const DEFAULT_CARD_STATE: CardState = {
  templateId: 'arch',
  themeId: 'midnight-pine',
  orientation: 'portrait',
  greeting: 'Merry Christmas',
  recipientName: 'Dear Clara & Julian,',
  wishMessage:
    'May your home be filled with the quiet magic of the season, warm gatherings around the table, and bright beginnings in the year ahead.',
  senderName: 'Warmly, The Vance Family',
  yearLabel: 'December 2026',
  typographyMood: 'editorial',
  accentOverride: null,
  showSnowfall: true,
  showBorderOrnament: true,
  photo: {
    src: CURATED_PHOTOS[0].src,
    curatedId: CURATED_PHOTOS[0].id,
    caption: CURATED_PHOTOS[0].caption,
    frameStyle: 'default',
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    showPhoto: true,
  },
  stickers: [
    {
      id: 'st-initial-star',
      stickerId: 'north-star',
      x: 84,
      y: 12,
      size: 11,
      rotation: 0,
      opacity: 0.92,
    },
    {
      id: 'st-initial-holly',
      stickerId: 'holly-sprig',
      x: 15,
      y: 88,
      size: 16,
      rotation: -14,
      opacity: 0.95,
    },
  ],
  customTexts: [],
};

export function getThemeById(id: string): CardThemeConfig {
  return CARD_THEMES.find((t) => t.id === id) ?? CARD_THEMES[0];
}

export function getTemplateById(id: string): CardTemplateConfig {
  return CARD_TEMPLATES.find((t) => t.id === id) ?? CARD_TEMPLATES[0];
}
