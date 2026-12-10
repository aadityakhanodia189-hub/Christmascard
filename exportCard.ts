import { getTemplateById, getThemeById } from '../data/cardCatalog';
import { getStickerDataUri } from '../data/stickers';
import type { CardState, PhotoFrameStyle } from '../types/card';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const cx = x + (w - drawW) / 2 + (offsetX / 100) * w * 0.4;
  const cy = y + (h - drawH) / 2 + (offsetY / 100) * h * 0.4;
  ctx.drawImage(img, cx, cy, drawW, drawH);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawFramedPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  frameStyle: PhotoFrameStyle,
  borderColor: string,
  zoom: number,
  offsetX: number,
  offsetY: number,
  caption?: string
) {
  ctx.save();

  if (frameStyle === 'polaroid') {
    const pad = Math.round(w * 0.055);
    const bottomPad = Math.round(h * 0.17);
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#FDFBF7';
    drawRoundedRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    const innerX = x + pad;
    const innerY = y + pad;
    const innerW = w - pad * 2;
    const innerH = h - pad - bottomPad;
    ctx.save();
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 3);
    ctx.clip();
    drawCoverImage(ctx, img, innerX, innerY, innerW, innerH, zoom, offsetX, offsetY);
    ctx.restore();

    if (caption) {
      ctx.fillStyle = '#2B2926';
      ctx.font = 'italic 500 28px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, x + w / 2, y + h - bottomPad / 2, innerW);
    }
    ctx.restore();
    return;
  }

  if (frameStyle === 'stamp') {
    ctx.fillStyle = '#FBF8F1';
    drawRoundedRectPath(ctx, x - 12, y - 12, w + 24, h + 24, 6);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    drawRoundedRectPath(ctx, x - 12, y - 12, w + 24, h + 24, 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.save();
  if (frameStyle === 'arch') {
    drawArchPath(ctx, x, y, w, h);
  } else if (frameStyle === 'circle') {
    const size = Math.min(w, h);
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.closePath();
  } else {
    drawRoundedRectPath(ctx, x, y, w, h, frameStyle === 'stamp' ? 4 : 18);
  }
  ctx.clip();
  drawCoverImage(ctx, img, x, y, w, h, zoom, offsetX, offsetY);
  ctx.restore();

  // Subtle gold/theme frame outline
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.5;
  if (frameStyle === 'arch') {
    drawArchPath(ctx, x, y, w, h);
    ctx.stroke();
  } else if (frameStyle === 'circle') {
    const size = Math.min(w, h);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, size / 2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (frameStyle !== 'stamp') {
    drawRoundedRectPath(ctx, x, y, w, h, 18);
    ctx.stroke();
  }

  ctx.restore();
}

export async function renderCardToCanvas(state: CardState): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const isPortrait = state.orientation === 'portrait';
  const W = isPortrait ? 1200 : 1500;
  const H = isPortrait ? 1500 : 1125;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const theme = getThemeById(state.themeId);
  const template = getTemplateById(state.templateId);
  const accent = state.accentOverride ?? theme.accent;
  const effectiveFrame: PhotoFrameStyle =
    state.photo.frameStyle === 'default' ? template.defaultFrame : state.photo.frameStyle;

  // 1. Background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  if (theme.backgroundImage) {
    const bgImg = await loadImage(theme.backgroundImage);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, 0, 0, W, H, theme.imageScale ?? 1.02, 0, 0);
      // Contrast scrim for text legibility
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(10,16,14,0.38)');
      grad.addColorStop(0.55, 'rgba(10,16,14,0.46)');
      grad.addColorStop(1, 'rgba(10,16,14,0.74)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, theme.isDark ? '#0B1412' : '#ECE7DC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // Load user photo if enabled
  const userPhoto =
    state.photo.showPhoto && state.photo.src ? await loadImage(state.photo.src) : null;

  // Full-bleed Keepsake photo fills entire background
  if (state.templateId === 'keepsake' && userPhoto) {
    drawCoverImage(
      ctx,
      userPhoto,
      0,
      0,
      W,
      H,
      state.photo.zoom,
      state.photo.offsetX,
      state.photo.offsetY
    );
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(10, 14, 12, 0.25)');
    scrim.addColorStop(0.42, 'rgba(10, 14, 12, 0.32)');
    scrim.addColorStop(0.75, 'rgba(10, 14, 12, 0.72)');
    scrim.addColorStop(1, 'rgba(10, 14, 12, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Subtle ornamental frame border
  if (state.showBorderOrnament) {
    const inset = 46;
    ctx.save();
    ctx.strokeStyle = state.templateId === 'keepsake' ? 'rgba(255,255,255,0.42)' : theme.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 10, inset + 10, W - (inset + 10) * 2, H - (inset + 10) * 2);

    // Delicate corner ticks
    const cLen = 18;
    const corners = [
      [inset, inset, 1, 1],
      [W - inset, inset, -1, 1],
      [inset, H - inset, 1, -1],
      [W - inset, H - inset, -1, -1],
    ];
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cLen, cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Typography helpers based on mood
  const headingFont = (size: number) => {
    if (state.typographyMood === 'italic-classic') {
      return `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
    }
    if (state.typographyMood === 'modern-clean') {
      return `600 ${Math.round(size * 0.82)}px "DM Sans", sans-serif`;
    }
    return `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  };

  const bodyFont = (size: number) => `400 ${size}px "DM Sans", sans-serif`;
  const serifItalicFont = (size: number) => `italic 500 ${size}px "Cormorant Garamond", Georgia, serif`;

  const primaryColor = state.templateId === 'keepsake' ? '#FAF7F0' : theme.textPrimary;
  const secondaryColor = state.templateId === 'keepsake' ? '#E4E0D8' : theme.textSecondary;
  const accentColor = state.templateId === 'keepsake' ? (state.accentOverride ?? '#E6C687') : accent;

  // 3. Draw template-specific layout
  if (state.templateId === 'keepsake') {
    // Bottom-anchored editorial typography over full-bleed photo
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = accentColor;
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(state.yearLabel.toUpperCase(), W / 2, 92);

    const textBaseY = isPortrait ? H * 0.57 : H * 0.48;
    ctx.fillStyle = primaryColor;
    ctx.font = headingFont(isPortrait ? 104 : 94);
    ctx.fillText(state.greeting, W / 2, textBaseY, W - 180);

    let cursorY = textBaseY + (isPortrait ? 124 : 112);
    if (state.recipientName.trim()) {
      ctx.fillStyle = accentColor;
      ctx.font = serifItalicFont(42);
      ctx.fillText(state.recipientName, W / 2, cursorY, W - 220);
      cursorY += 62;
    }

    ctx.fillStyle = secondaryColor;
    ctx.font = bodyFont(29);
    const wishLines = wrapTextLines(ctx, state.wishMessage, W - 240);
    for (const line of wishLines.slice(0, 5)) {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += 44;
    }

    cursorY += 24;
    ctx.fillStyle = primaryColor;
    ctx.font = serifItalicFont(36);
    ctx.fillText(state.senderName, W / 2, cursorY, W - 220);
  } else if (state.templateId === 'postcard') {
    // Split two-column postcard layout
    const padX = 96;
    const padY = 104;
    const innerW = W - padX * 2;
    const innerH = H - padY * 2;

    if (isPortrait) {
      // Top photo, bottom stationery note
      const photoH = userPhoto ? Math.round(innerH * 0.45) : 0;
      if (userPhoto) {
        drawFramedPhoto(
          ctx,
          userPhoto,
          padX,
          padY + 26,
          innerW,
          photoH,
          effectiveFrame === 'default' ? 'rounded' : effectiveFrame,
          accentColor,
          state.photo.zoom,
          state.photo.offsetX,
          state.photo.offsetY,
          state.photo.caption
        );
      }
      const noteTop = userPhoto ? padY + photoH + 86 : padY + 120;
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, noteTop - 28);
      ctx.lineTo(W - padX, noteTop - 28);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = accentColor;
      ctx.font = '500 22px "DM Sans", sans-serif';
      ctx.fillText(state.yearLabel.toUpperCase(), padX, noteTop);

      ctx.fillStyle = primaryColor;
      ctx.font = headingFont(84);
      ctx.fillText(state.greeting, padX, noteTop + 38, innerW);

      let y = noteTop + 144;
      if (state.recipientName.trim()) {
        ctx.fillStyle = accentColor;
        ctx.font = serifItalicFont(38);
        ctx.fillText(state.recipientName, padX, y, innerW);
        y += 56;
      }

      ctx.fillStyle = secondaryColor;
      ctx.font = bodyFont(28);
      const lines = wrapTextLines(ctx, state.wishMessage, innerW);
      for (const line of lines.slice(0, 6)) {
        ctx.fillText(line, padX, y);
        y += 42;
      }

      ctx.fillStyle = primaryColor;
      ctx.font = serifItalicFont(34);
      ctx.fillText(state.senderName, padX, H - padY - 46, innerW);
    } else {
      // Landscape classic postcard split: photo left, note right
      const colGap = 64;
      const leftW = Math.round(innerW * 0.48);
      const rightX = padX + leftW + colGap;
      const rightW = innerW - leftW - colGap;

      if (userPhoto) {
        drawFramedPhoto(
          ctx,
          userPhoto,
          padX,
          padY + 20,
          leftW,
          innerH - 40,
          effectiveFrame === 'default' ? 'rounded' : effectiveFrame,
          accentColor,
          state.photo.zoom,
          state.photo.offsetX,
          state.photo.offsetY,
          state.photo.caption
        );
      }

      // Vertical postcard divider
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX + leftW + colGap / 2, padY + 30);
      ctx.lineTo(padX + leftW + colGap / 2, H - padY - 30);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = accentColor;
      ctx.font = '500 20px "DM Sans", sans-serif';
      ctx.fillText(state.yearLabel.toUpperCase(), rightX, padY + 34);

      ctx.fillStyle = primaryColor;
      ctx.font = headingFont(76);
      const greetLines = wrapTextLines(ctx, state.greeting, rightW);
      let y = padY + 76;
      for (const gl of greetLines.slice(0, 2)) {
        ctx.fillText(gl, rightX, y, rightW);
        y += 80;
      }

      y += 18;
      if (state.recipientName.trim()) {
        ctx.fillStyle = accentColor;
        ctx.font = serifItalicFont(38);
        ctx.fillText(state.recipientName, rightX, y, rightW);
        y += 56;
      }

      ctx.fillStyle = secondaryColor;
      ctx.font = bodyFont(27);
      const lines = wrapTextLines(ctx, state.wishMessage, rightW);
      for (const line of lines.slice(0, 7)) {
        ctx.fillText(line, rightX, y);
        y += 42;
      }

      ctx.fillStyle = primaryColor;
      ctx.font = serifItalicFont(34);
      ctx.fillText(state.senderName, rightX, H - padY - 58, rightW);
    }
  } else if (state.templateId === 'letterpress') {
    // Pure luxury typographic stationery centered
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = accentColor;
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(state.yearLabel.toUpperCase(), W / 2, isPortrait ? 180 : 140);

    // Ornamental divider
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 56, isPortrait ? 236 : 192);
    ctx.lineTo(W / 2 + 56, isPortrait ? 236 : 192);
    ctx.stroke();

    const greetY = isPortrait ? 310 : 250;
    ctx.fillStyle = primaryColor;
    ctx.font = headingFont(isPortrait ? 122 : 114);
    const greetLines = wrapTextLines(ctx, state.greeting, W - 220);
    let y = greetY;
    for (const gl of greetLines.slice(0, 2)) {
      ctx.fillText(gl, W / 2, y, W - 200);
      y += isPortrait ? 128 : 116;
    }

    y += 38;
    if (state.recipientName.trim()) {
      ctx.fillStyle = accentColor;
      ctx.font = serifItalicFont(48);
      ctx.fillText(state.recipientName, W / 2, y, W - 240);
      y += 78;
    }

    ctx.fillStyle = secondaryColor;
    ctx.font = bodyFont(32);
    const lines = wrapTextLines(ctx, state.wishMessage, W - 280);
    for (const line of lines.slice(0, 6)) {
      ctx.fillText(line, W / 2, y);
      y += 50;
    }

    y += 52;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 80, y);
    ctx.lineTo(W / 2 + 80, y);
    ctx.stroke();

    ctx.fillStyle = primaryColor;
    ctx.font = serifItalicFont(42);
    ctx.fillText(state.senderName, W / 2, y + 36, W - 240);
  } else {
    // Editorial Arch, Holiday Polaroid, Snowglobe Medallion
    const isPolaroid = state.templateId === 'polaroid';
    const isMedallion = state.templateId === 'medallion';
    const frameMode: PhotoFrameStyle =
      state.photo.frameStyle !== 'default'
        ? state.photo.frameStyle
        : isPolaroid
          ? 'polaroid'
          : isMedallion
            ? 'circle'
            : 'arch';

    if (isPortrait) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = accentColor;
      ctx.font = '500 21px "DM Sans", sans-serif';
      ctx.fillText(state.yearLabel.toUpperCase(), W / 2, 92);

      let textStartY = 240;
      if (userPhoto) {
        const photoW = isMedallion ? 520 : isPolaroid ? 620 : 620;
        const photoH = isMedallion ? 520 : isPolaroid ? 660 : 650;
        const photoX = (W - photoW) / 2;
        const photoY = 148;

        ctx.save();
        if (isPolaroid) {
          ctx.translate(photoX + photoW / 2, photoY + photoH / 2);
          ctx.rotate((-2.2 * Math.PI) / 180);
          ctx.translate(-(photoX + photoW / 2), -(photoY + photoH / 2));
        }
        drawFramedPhoto(
          ctx,
          userPhoto,
          photoX,
          photoY,
          photoW,
          photoH,
          frameMode,
          accentColor,
          state.photo.zoom,
          state.photo.offsetX,
          state.photo.offsetY,
          state.photo.caption
        );
        ctx.restore();
        textStartY = photoY + photoH + 54;
      }

      ctx.fillStyle = primaryColor;
      ctx.font = headingFont(94);
      ctx.fillText(state.greeting, W / 2, textStartY, W - 180);

      let y = textStartY + 114;
      if (state.recipientName.trim()) {
        ctx.fillStyle = accentColor;
        ctx.font = serifItalicFont(40);
        ctx.fillText(state.recipientName, W / 2, y, W - 220);
        y += 58;
      }

      ctx.fillStyle = secondaryColor;
      ctx.font = bodyFont(28);
      const lines = wrapTextLines(ctx, state.wishMessage, W - 240);
      for (const line of lines.slice(0, 5)) {
        ctx.fillText(line, W / 2, y);
        y += 42;
      }

      ctx.fillStyle = primaryColor;
      ctx.font = serifItalicFont(36);
      ctx.fillText(state.senderName, W / 2, Math.min(H - 122, y + 26), W - 220);
    } else {
      // Landscape arrangement: photo left, centered editorial typography right
      const leftW = userPhoto ? 560 : 0;
      const photoX = 112;
      const photoH = isMedallion ? 560 : 680;
      const photoY = (H - photoH) / 2;

      if (userPhoto) {
        ctx.save();
        if (isPolaroid) {
          ctx.translate(photoX + leftW / 2, photoY + photoH / 2);
          ctx.rotate((-2.2 * Math.PI) / 180);
          ctx.translate(-(photoX + leftW / 2), -(photoY + photoH / 2));
        }
        drawFramedPhoto(
          ctx,
          userPhoto,
          photoX,
          photoY,
          leftW,
          photoH,
          frameMode,
          accentColor,
          state.photo.zoom,
          state.photo.offsetX,
          state.photo.offsetY,
          state.photo.caption
        );
        ctx.restore();
      }

      const textCenterX = userPhoto ? photoX + leftW + (W - (photoX + leftW) - 96) / 2 : W / 2;
      const textMaxW = userPhoto ? W - (photoX + leftW) - 180 : W - 260;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      ctx.fillStyle = accentColor;
      ctx.font = '500 21px "DM Sans", sans-serif';
      ctx.fillText(state.yearLabel.toUpperCase(), textCenterX, 200);

      ctx.fillStyle = primaryColor;
      ctx.font = headingFont(88);
      const greetLines = wrapTextLines(ctx, state.greeting, textMaxW);
      let y = 250;
      for (const gl of greetLines.slice(0, 2)) {
        ctx.fillText(gl, textCenterX, y, textMaxW);
        y += 94;
      }

      y += 18;
      if (state.recipientName.trim()) {
        ctx.fillStyle = accentColor;
        ctx.font = serifItalicFont(40);
        ctx.fillText(state.recipientName, textCenterX, y, textMaxW);
        y += 60;
      }

      ctx.fillStyle = secondaryColor;
      ctx.font = bodyFont(28);
      const lines = wrapTextLines(ctx, state.wishMessage, textMaxW);
      for (const line of lines.slice(0, 6)) {
        ctx.fillText(line, textCenterX, y);
        y += 44;
      }

      ctx.fillStyle = primaryColor;
      ctx.font = serifItalicFont(36);
      ctx.fillText(state.senderName, textCenterX, Math.min(H - 170, y + 36), textMaxW);
    }
  }

  // 4. Placed festive stickers
  for (const sticker of state.stickers) {
    const uri = getStickerDataUri(sticker.stickerId);
    if (!uri) continue;
    const img = await loadImage(uri);
    if (!img) continue;

    const px = (sticker.x / 100) * W;
    const py = (sticker.y / 100) * H;
    const sizePx = (sticker.size / 100) * W;

    ctx.save();
    ctx.globalAlpha = sticker.opacity;
    ctx.translate(px, py);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.drawImage(img, -sizePx / 2, -sizePx / 2, sizePx, sizePx);
    ctx.restore();
  }

  // 5. Custom floating text layers
  for (const layer of state.customTexts) {
    const px = (layer.x / 100) * W;
    const py = (layer.y / 100) * H;
    const scaledSize = Math.round(layer.fontSize * (W / 540));

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.fillStyle = layer.color;
    ctx.textAlign = layer.align;
    ctx.textBaseline = 'middle';
    if (layer.fontStyle === 'serif') {
      ctx.font = `600 ${scaledSize}px "Cormorant Garamond", Georgia, serif`;
    } else if (layer.fontStyle === 'serif-italic') {
      ctx.font = `italic 600 ${scaledSize}px "Cormorant Garamond", Georgia, serif`;
    } else {
      ctx.font = `500 ${scaledSize}px "DM Sans", sans-serif`;
    }

    const lines = layer.text.split('\n');
    const lineHeight = scaledSize * 1.25;
    const totalH = lines.length * lineHeight;
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, -totalH / 2 + lineHeight / 2 + i * lineHeight);
    });
    ctx.restore();
  }

  return canvas;
}

export async function exportCardBlob(
  state: CardState,
  format: 'png' | 'jpeg' = 'png'
): Promise<Blob> {
  const canvas = await renderCardToCanvas(state);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not generate card image.'));
          return;
        }
        resolve(blob);
      },
      format === 'jpeg' ? 'image/jpeg' : 'image/png',
      format === 'jpeg' ? 0.94 : 1
    );
  });
}

export async function downloadCardFile(
  state: CardState,
  format: 'png' | 'jpeg' = 'png'
): Promise<void> {
  const blob = await exportCardBlob(state, format);
  const url = URL.createObjectURL(blob);
  const safeName = (state.recipientName || state.greeting || 'christmas-card')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const link = document.createElement('a');
  link.href = url;
  link.download = `noel-press-${safeName || 'holiday-card'}.${format === 'jpeg' ? 'jpg' : 'png'}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
