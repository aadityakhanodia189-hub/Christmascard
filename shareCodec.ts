import { CURATED_PHOTOS, DEFAULT_CARD_STATE } from '../data/cardCatalog';
import type { CardState } from '../types/card';

const DRAFT_STORAGE_KEY = 'noel-press-draft-v1';

interface CompactCardPayload {
  t: CardState['templateId'];
  th: CardState['themeId'];
  o: CardState['orientation'];
  g: string;
  r: string;
  w: string;
  s: string;
  y: string;
  m: CardState['typographyMood'];
  a: string | null;
  sn: boolean;
  bo: boolean;
  ph: {
    cid: string | null;
    cap: string;
    fs: CardState['photo']['frameStyle'];
    z: number;
    ox: number;
    oy: number;
    sh: boolean;
  };
  st: Array<[string, number, number, number, number, number]>;
  ct: Array<[string, number, number, number, number, 'serif' | 'serif-italic' | 'sans', string, 'left' | 'center' | 'right']>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCardToHash(state: CardState): string {
  const payload: CompactCardPayload = {
    t: state.templateId,
    th: state.themeId,
    o: state.orientation,
    g: state.greeting,
    r: state.recipientName,
    w: state.wishMessage,
    s: state.senderName,
    y: state.yearLabel,
    m: state.typographyMood,
    a: state.accentOverride,
    sn: state.showSnowfall,
    bo: state.showBorderOrnament,
    ph: {
      cid: state.photo.curatedId,
      cap: state.photo.caption,
      fs: state.photo.frameStyle,
      z: Number(state.photo.zoom.toFixed(2)),
      ox: Math.round(state.photo.offsetX),
      oy: Math.round(state.photo.offsetY),
      sh: state.photo.showPhoto,
    },
    st: state.stickers.map((item) => [
      item.stickerId,
      Math.round(item.x * 10) / 10,
      Math.round(item.y * 10) / 10,
      Math.round(item.size * 10) / 10,
      Math.round(item.rotation),
      Math.round(item.opacity * 100) / 100,
    ]),
    ct: state.customTexts.map((txt) => [
      txt.text,
      Math.round(txt.x * 10) / 10,
      Math.round(txt.y * 10) / 10,
      txt.fontSize,
      Math.round(txt.rotation),
      txt.fontStyle,
      txt.color,
      txt.align,
    ]),
  };
  return `#card=${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeCardFromHash(hash: string): CardState | null {
  if (!hash || !hash.startsWith('#card=')) return null;
  try {
    const raw = fromBase64Url(hash.slice(6));
    const p = JSON.parse(raw) as Partial<CompactCardPayload>;
    const curatedPhoto = p.ph?.cid
      ? CURATED_PHOTOS.find((c) => c.id === p.ph?.cid) ?? CURATED_PHOTOS[0]
      : CURATED_PHOTOS[0];

    return {
      ...DEFAULT_CARD_STATE,
      templateId: p.t ?? DEFAULT_CARD_STATE.templateId,
      themeId: p.th ?? DEFAULT_CARD_STATE.themeId,
      orientation: p.o ?? DEFAULT_CARD_STATE.orientation,
      greeting: typeof p.g === 'string' ? p.g : DEFAULT_CARD_STATE.greeting,
      recipientName: typeof p.r === 'string' ? p.r : DEFAULT_CARD_STATE.recipientName,
      wishMessage: typeof p.w === 'string' ? p.w : DEFAULT_CARD_STATE.wishMessage,
      senderName: typeof p.s === 'string' ? p.s : DEFAULT_CARD_STATE.senderName,
      yearLabel: typeof p.y === 'string' ? p.y : DEFAULT_CARD_STATE.yearLabel,
      typographyMood: p.m ?? DEFAULT_CARD_STATE.typographyMood,
      accentOverride: p.a ?? null,
      showSnowfall: p.sn ?? true,
      showBorderOrnament: p.bo ?? true,
      photo: {
        src: p.ph?.sh === false ? null : curatedPhoto.src,
        curatedId: p.ph?.cid ?? curatedPhoto.id,
        caption: p.ph?.cap ?? curatedPhoto.caption,
        frameStyle: p.ph?.fs ?? 'default',
        zoom: p.ph?.z ?? 1,
        offsetX: p.ph?.ox ?? 0,
        offsetY: p.ph?.oy ?? 0,
        showPhoto: p.ph?.sh ?? true,
      },
      stickers: Array.isArray(p.st)
        ? p.st.map((tuple, idx) => ({
            id: `shared-st-${idx}`,
            stickerId: tuple[0],
            x: tuple[1],
            y: tuple[2],
            size: tuple[3],
            rotation: tuple[4],
            opacity: tuple[5] ?? 1,
          }))
        : [],
      customTexts: Array.isArray(p.ct)
        ? p.ct.map((tuple, idx) => ({
            id: `shared-ct-${idx}`,
            text: tuple[0],
            x: tuple[1],
            y: tuple[2],
            fontSize: tuple[3],
            rotation: tuple[4],
            fontStyle: tuple[5],
            color: tuple[6],
            align: tuple[7],
          }))
        : [],
    };
  } catch {
    return null;
  }
}

export function buildShareableCardUrl(state: CardState): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}${encodeCardToHash(state)}`;
}

export function saveDraftToStorage(state: CardState): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors if user uploaded a very large photo
  }
}

export function loadDraftFromStorage(): CardState | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CardState>;
    return {
      ...DEFAULT_CARD_STATE,
      ...parsed,
      photo: {
        ...DEFAULT_CARD_STATE.photo,
        ...(parsed.photo ?? {}),
      },
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : DEFAULT_CARD_STATE.stickers,
      customTexts: Array.isArray(parsed.customTexts) ? parsed.customTexts : [],
    };
  } catch {
    return null;
  }
}

/**
 * Downscales uploaded photos smoothly to <= 1600px JPEG data URL so card editing
 * and 2x PNG exporting remain instantaneous and memory-safe.
 */
export function processUploadedImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 1600;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
