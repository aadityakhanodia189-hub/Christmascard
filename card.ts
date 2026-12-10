export type CardTemplateId =
  | 'arch'
  | 'postcard'
  | 'keepsake'
  | 'polaroid'
  | 'letterpress'
  | 'medallion';

export type CardThemeId =
  | 'midnight-pine'
  | 'winter-alabaster'
  | 'burgundy-velvet'
  | 'nordic-frost'
  | 'starlit-indigo'
  | 'candlelit-spruce'
  | 'snowy-cabin'
  | 'gilded-botanical';

export type CardOrientation = 'portrait' | 'landscape';

export type PhotoFrameStyle = 'default' | 'arch' | 'polaroid' | 'circle' | 'stamp' | 'rounded';

export type TypographyMood = 'editorial' | 'italic-classic' | 'modern-clean';

export type EditorTab = 'templates' | 'themes' | 'text' | 'media';

export interface PlacedSticker {
  id: string;
  stickerId: string;
  /** Normalized 0..100 coordinates relative to card width/height */
  x: number;
  y: number;
  /** Width as percentage of card width (typically 8..36) */
  size: number;
  /** Degrees -180..180 */
  rotation: number;
  opacity: number;
}

export interface CustomTextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  rotation: number;
  fontStyle: 'serif' | 'serif-italic' | 'sans';
  color: string;
  align: 'left' | 'center' | 'right';
}

export interface CardPhotoConfig {
  /** URL string (built-in asset path or uploaded data URL) or null if disabled */
  src: string | null;
  /** ID of curated photo if selected from gallery, else null for user upload */
  curatedId: string | null;
  caption: string;
  frameStyle: PhotoFrameStyle;
  zoom: number;
  offsetX: number;
  offsetY: number;
  showPhoto: boolean;
}

export interface CardState {
  templateId: CardTemplateId;
  themeId: CardThemeId;
  orientation: CardOrientation;
  greeting: string;
  recipientName: string;
  wishMessage: string;
  senderName: string;
  yearLabel: string;
  typographyMood: TypographyMood;
  accentOverride: string | null;
  showSnowfall: boolean;
  showBorderOrnament: boolean;
  photo: CardPhotoConfig;
  stickers: PlacedSticker[];
  customTexts: CustomTextLayer[];
}

export interface CardThemeConfig {
  id: CardThemeId;
  name: string;
  category: 'paper' | 'photographic';
  isDark: boolean;
  bg: string;
  bgGradient: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  border: string;
  backgroundImage?: string;
  imageScale?: number;
  scrim?: string;
}

export interface CardTemplateConfig {
  id: CardTemplateId;
  name: string;
  summary: string;
  supportsPhoto: boolean;
  defaultFrame: PhotoFrameStyle;
}

export interface CuratedPhoto {
  id: string;
  title: string;
  src: string;
  caption: string;
}

export interface WishPreset {
  id: string;
  label: string;
  greeting: string;
  wish: string;
}
