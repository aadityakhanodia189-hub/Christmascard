import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, Trash2, Upload } from 'lucide-react';
import { getTemplateById, getThemeById } from '../data/cardCatalog';
import { getStickerDataUri } from '../data/stickers';
import type {
  CardState,
  CustomTextLayer,
  PhotoFrameStyle,
  PlacedSticker,
} from '../types/card';

export type SelectedCanvasItem =
  | { kind: 'sticker'; id: string }
  | { kind: 'text'; id: string }
  | null;

interface CardCanvasProps {
  state: CardState;
  readOnly?: boolean;
  selectedItem: SelectedCanvasItem;
  onSelectItem: (item: SelectedCanvasItem) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onDeleteSticker: (id: string) => void;
  onUpdateCustomText: (id: string, patch: Partial<CustomTextLayer>) => void;
  onDeleteCustomText: (id: string) => void;
  onUpdateField?: (
    field: 'greeting' | 'recipientName' | 'wishMessage' | 'senderName' | 'yearLabel',
    value: string
  ) => void;
  onFocusTextSection?: () => void;
  onDropPhotoFile?: (file: File) => void;
}

interface DragState {
  mode: 'move' | 'resize' | 'rotate';
  kind: 'sticker' | 'text';
  id: string;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  startSize: number;
  startRotation: number;
  centerX: number;
  centerY: number;
  startAngle: number;
}

const SNOW_PARTICLES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: ((idx * 17 + 7) % 94) + 3,
  size: 2.5 + (idx % 4) * 1.4,
  duration: 7 + (idx % 6) * 2.1,
  delay: -((idx * 1.37) % 10),
  drift: (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 5) * 6),
  opacity: 0.35 + (idx % 4) * 0.14,
}));

export const CardCanvas: React.FC<CardCanvasProps> = ({
  state,
  readOnly = false,
  selectedItem,
  onSelectItem,
  onUpdateSticker,
  onDeleteSticker,
  onUpdateCustomText,
  onDeleteCustomText,
  onUpdateField,
  onFocusTextSection,
  onDropPhotoFile,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [isDragFileOver, setIsDragFileOver] = useState(false);
  const [photoBroken, setPhotoBroken] = useState(false);
  const [bgBroken, setBgBroken] = useState(false);
  const [editingField, setEditingField] = useState<
    'greeting' | 'recipientName' | 'wishMessage' | 'senderName' | 'yearLabel' | null
  >(null);

  useEffect(() => {
    setPhotoBroken(false);
  }, [state.photo.src]);

  useEffect(() => {
    setBgBroken(false);
  }, [state.themeId]);

  const theme = useMemo(() => getThemeById(state.themeId), [state.themeId]);
  const template = useMemo(() => getTemplateById(state.templateId), [state.templateId]);
  const accentColor =
    state.templateId === 'keepsake'
      ? (state.accentOverride ?? '#E6C687')
      : (state.accentOverride ?? theme.accent);

  const primaryTextColor = state.templateId === 'keepsake' ? '#FAF7F0' : theme.textPrimary;
  const secondaryTextColor = state.templateId === 'keepsake' ? '#E4E0D8' : theme.textSecondary;
  const effectiveFrame: PhotoFrameStyle =
    state.photo.frameStyle === 'default' ? template.defaultFrame : state.photo.frameStyle;

  const isPortrait = state.orientation === 'portrait';
  const hasPhoto = Boolean(state.photo.showPhoto && state.photo.src && !photoBroken);

  // Pointer dragging for stickers & custom text layers
  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragState || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      if (dragState.mode === 'move') {
        const dxPct = ((e.clientX - dragState.startClientX) / rect.width) * 100;
        const dyPct = ((e.clientY - dragState.startClientY) / rect.height) * 100;
        const nextX = Math.max(4, Math.min(96, dragState.startX + dxPct));
        const nextY = Math.max(4, Math.min(96, dragState.startY + dyPct));
        if (dragState.kind === 'sticker') {
          onUpdateSticker(dragState.id, { x: nextX, y: nextY });
        } else {
          onUpdateCustomText(dragState.id, { x: nextX, y: nextY });
        }
      } else if (dragState.mode === 'resize') {
        const deltaPx = e.clientX - dragState.startClientX + (e.clientY - dragState.startClientY) * 0.5;
        if (dragState.kind === 'sticker') {
          const nextSize = Math.max(6, Math.min(44, dragState.startSize + (deltaPx / rect.width) * 100));
          onUpdateSticker(dragState.id, { size: Math.round(nextSize * 10) / 10 });
        } else {
          const nextFont = Math.max(12, Math.min(54, Math.round(dragState.startSize + deltaPx * 0.16)));
          onUpdateCustomText(dragState.id, { fontSize: nextFont });
        }
      } else if (dragState.mode === 'rotate') {
        const angle =
          (Math.atan2(e.clientY - dragState.centerY, e.clientX - dragState.centerX) * 180) /
          Math.PI;
        let nextRot = Math.round(dragState.startRotation + (angle - dragState.startAngle));
        if (Math.abs(nextRot) < 4) nextRot = 0;
        if (dragState.kind === 'sticker') {
          onUpdateSticker(dragState.id, { rotation: nextRot });
        } else {
          onUpdateCustomText(dragState.id, { rotation: nextRot });
        }
      }
    },
    [dragState, onUpdateSticker, onUpdateCustomText]
  );

  const handlePointerUp = useCallback(() => {
    setDragState(null);
  }, []);

  useEffect(() => {
    if (!dragState) return;
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, handlePointerMove, handlePointerUp]);

  const startDrag = (
    e: React.PointerEvent,
    mode: 'move' | 'resize' | 'rotate',
    kind: 'sticker' | 'text',
    item: PlacedSticker | CustomTextLayer
  ) => {
    if (readOnly) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectItem({ kind, id: item.id });
    setEditingField(null);

    const rect = cardRef.current?.getBoundingClientRect();
    const centerX = rect ? rect.left + (item.x / 100) * rect.width : e.clientX;
    const centerY = rect ? rect.top + (item.y / 100) * rect.height : e.clientY;
    const startAngle = (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;

    setDragState({
      mode,
      kind,
      id: item.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: item.x,
      startY: item.y,
      startSize: kind === 'sticker' ? (item as PlacedSticker).size : (item as CustomTextLayer).fontSize,
      startRotation: item.rotation,
      centerX,
      centerY,
      startAngle,
    });
  };

  // Typography styling classes based on mood
  const headingClass =
    state.typographyMood === 'italic-classic'
      ? 'font-serif italic font-semibold tracking-tight'
      : state.typographyMood === 'modern-clean'
        ? 'font-sans font-semibold tracking-tight'
        : 'font-serif font-semibold tracking-tight';

  // Inline editable text helper
  const renderEditableText = (
    field: 'greeting' | 'recipientName' | 'wishMessage' | 'senderName' | 'yearLabel',
    value: string,
    className: string,
    color: string,
    multiline = false
  ) => {
    const isEditing = !readOnly && editingField === field;
    if (isEditing && onUpdateField) {
      if (multiline) {
        return (
          <textarea
            autoFocus
            rows={4}
            value={value}
            onChange={(e) => onUpdateField(field, e.target.value)}
            onBlur={() => setEditingField(null)}
            onClick={(e) => e.stopPropagation()}
            style={{ color }}
            className={`${className} w-full bg-black/15 backdrop-blur-xs rounded px-2 py-1 outline-none ring-1 ring-white/50 resize-none`}
          />
        );
      }
      return (
        <input
          autoFocus
          type="text"
          value={value}
          onChange={(e) => onUpdateField(field, e.target.value)}
          onBlur={() => setEditingField(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setEditingField(null);
          }}
          onClick={(e) => e.stopPropagation()}
          style={{ color }}
          className={`${className} w-full bg-black/15 backdrop-blur-xs rounded px-2 py-0.5 outline-none ring-1 ring-white/50 text-center`}
        />
      );
    }

    return (
      <div
        onClick={(e) => {
          if (readOnly) return;
          e.stopPropagation();
          onSelectItem(null);
          setEditingField(field);
          onFocusTextSection?.();
        }}
        title={readOnly ? undefined : 'Click to edit text'}
        style={{ color }}
        className={`${className} ${
          readOnly
            ? ''
            : 'cursor-text rounded transition-colors hover:bg-white/10 focus-visible:outline-none'
        }`}
      >
        {value || (readOnly ? '' : 'Click to edit')}
      </div>
    );
  };

  // Framed photo renderer
  const renderPhotoFrame = (containerClass: string, tilt = false) => {
    if (!hasPhoto || !state.photo.src) return null;

    const imgTransform = `translate(${state.photo.offsetX * 0.4}%, ${state.photo.offsetY * 0.4}%) scale(${state.photo.zoom})`;

    if (effectiveFrame === 'polaroid') {
      return (
        <div
          className={`${containerClass} bg-[#FDFBF7] p-2.5 pb-7 sm:p-3 sm:pb-9 rounded-[4px] shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-transform duration-200`}
          style={{ transform: tilt ? 'rotate(-2.2deg)' : undefined }}
        >
          <div className="relative w-full h-full overflow-hidden rounded-[2px] bg-stone-200">
            <img
              src={state.photo.src}
              alt={state.photo.caption || 'Holiday memory'}
              referrerPolicy="no-referrer"
              onError={() => setPhotoBroken(true)}
              style={{ transform: imgTransform }}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </div>
          {state.photo.caption && (
            <p className="mt-1.5 text-center font-serif italic text-[13px] sm:text-[15px] text-stone-800 truncate px-1">
              {state.photo.caption}
            </p>
          )}
        </div>
      );
    }

    if (effectiveFrame === 'stamp') {
      return (
        <div
          className={`${containerClass} p-2 bg-[#FBF8F1] rounded-sm shadow-md`}
          style={{ border: `2px dashed ${accentColor}` }}
        >
          <div className="relative w-full h-full overflow-hidden rounded-[2px] bg-stone-200">
            <img
              src={state.photo.src}
              alt={state.photo.caption || 'Holiday memory'}
              referrerPolicy="no-referrer"
              onError={() => setPhotoBroken(true)}
              style={{ transform: imgTransform }}
              className="w-full h-full object-cover select-none pointer-events-none"
            />
          </div>
        </div>
      );
    }

    const shapeClass =
      effectiveFrame === 'arch'
        ? 'rounded-t-full rounded-b-sm'
        : effectiveFrame === 'circle'
          ? 'rounded-full aspect-square'
          : 'rounded-xl';

    return (
      <div
        className={`${containerClass} ${shapeClass} overflow-hidden relative shadow-[0_12px_30px_rgba(0,0,0,0.22)]`}
        style={{
          border: `1.5px solid ${accentColor}`,
          transform: tilt ? 'rotate(-2deg)' : undefined,
        }}
      >
        <img
          src={state.photo.src}
          alt={state.photo.caption || 'Holiday memory'}
          referrerPolicy="no-referrer"
          onError={() => setPhotoBroken(true)}
          style={{ transform: imgTransform }}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      </div>
    );
  };

  // Drag & drop photo onto card
  const handleDragOver = (e: React.DragEvent) => {
    if (readOnly || !onDropPhotoFile) return;
    e.preventDefault();
    setIsDragFileOver(true);
  };

  const handleDragLeave = () => {
    setIsDragFileOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (readOnly || !onDropPhotoFile) return;
    e.preventDefault();
    setIsDragFileOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropPhotoFile(file);
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={() => {
        if (!readOnly) {
          onSelectItem(null);
          setEditingField(null);
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        backgroundColor: theme.bg,
        backgroundImage: theme.backgroundImage ? undefined : theme.bgGradient,
      }}
      className={`relative w-full overflow-hidden select-none shadow-[0_24px_60px_-15px_rgba(20,24,20,0.28)] transition-[aspect-ratio] duration-200 ${
        isPortrait ? 'aspect-[4/5] max-w-[520px]' : 'aspect-[4/3] max-w-[680px]'
      } rounded-[4px]`}
    >
      {/* Photographic theme background */}
      {theme.backgroundImage && !bgBroken && (
        <>
          <img
            src={theme.backgroundImage}
            alt={theme.name}
            referrerPolicy="no-referrer"
            onError={() => setBgBroken(true)}
            style={{ transform: `scale(${theme.imageScale ?? 1.02})` }}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: theme.scrim ?? theme.bgGradient }}
          />
        </>
      )}

      {/* Full-bleed keepsake user photo background */}
      {state.templateId === 'keepsake' && hasPhoto && state.photo.src && (
        <>
          <img
            src={state.photo.src}
            alt={state.photo.caption || 'Holiday keepsake photo'}
            referrerPolicy="no-referrer"
            onError={() => setPhotoBroken(true)}
            style={{
              transform: `translate(${state.photo.offsetX * 0.4}%, ${state.photo.offsetY * 0.4}%) scale(${state.photo.zoom})`,
            }}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,14,12,0.26) 0%, rgba(10,14,12,0.34) 44%, rgba(10,14,12,0.74) 76%, rgba(10,14,12,0.88) 100%)',
            }}
          />
        </>
      )}

      {/* Subtle paper tactile grain */}
      <div className="absolute inset-0 card-paper-grain pointer-events-none opacity-60" />

      {/* Ornamental double stationery frame */}
      {state.showBorderOrnament && (
        <div
          className="absolute inset-[3.6%] pointer-events-none"
          style={{
            border: `1px solid ${state.templateId === 'keepsake' ? 'rgba(255,255,255,0.42)' : theme.border}`,
          }}
        >
          <div
            className="absolute inset-[5px]"
            style={{
              border: `0.75px solid ${state.templateId === 'keepsake' ? 'rgba(255,255,255,0.22)' : theme.border}`,
            }}
          />
          {/* Corner brass ticks */}
          <span
            className="absolute -top-[1px] -left-[1px] w-3 h-3 border-t-2 border-l-2"
            style={{ borderColor: accentColor }}
          />
          <span
            className="absolute -top-[1px] -right-[1px] w-3 h-3 border-t-2 border-r-2"
            style={{ borderColor: accentColor }}
          />
          <span
            className="absolute -bottom-[1px] -left-[1px] w-3 h-3 border-b-2 border-l-2"
            style={{ borderColor: accentColor }}
          />
          <span
            className="absolute -bottom-[1px] -right-[1px] w-3 h-3 border-b-2 border-r-2"
            style={{ borderColor: accentColor }}
          />
        </div>
      )}

      {/* Template Layout Content */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {state.templateId === 'keepsake' && (
          <div className="flex-1 flex flex-col justify-between items-center text-center px-[9%] py-[8.5%]">
            {renderEditableText(
              'yearLabel',
              state.yearLabel,
              'text-[10px] sm:text-[11px] font-sans font-medium tracking-[0.22em] uppercase',
              accentColor
            )}
            <div className="mt-auto w-full max-w-[92%] space-y-2.5 sm:space-y-3 pb-1">
              {renderEditableText(
                'greeting',
                state.greeting,
                `${headingClass} text-[2rem] sm:text-[2.75rem] leading-[1.06] [text-wrap:balance]`,
                primaryTextColor
              )}
              {renderEditableText(
                'recipientName',
                state.recipientName,
                'font-serif italic text-[1.15rem] sm:text-[1.45rem] leading-snug',
                accentColor
              )}
              {renderEditableText(
                'wishMessage',
                state.wishMessage,
                'font-sans text-[12px] sm:text-[13.5px] leading-[1.6] max-w-[44ch] mx-auto',
                secondaryTextColor,
                true
              )}
              <div className="pt-2">
                {renderEditableText(
                  'senderName',
                  state.senderName,
                  'font-serif italic text-[1.05rem] sm:text-[1.25rem]',
                  primaryTextColor
                )}
              </div>
            </div>
          </div>
        )}

        {state.templateId === 'letterpress' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-[11%] py-[10%] space-y-4 sm:space-y-5">
            {renderEditableText(
              'yearLabel',
              state.yearLabel,
              'text-[10px] sm:text-[11px] font-sans font-medium tracking-[0.24em] uppercase',
              accentColor
            )}
            <div className="w-12 h-[1px]" style={{ backgroundColor: accentColor }} />
            {renderEditableText(
              'greeting',
              state.greeting,
              `${headingClass} text-[2.3rem] sm:text-[3.2rem] leading-[1.04] [text-wrap:balance]`,
              primaryTextColor
            )}
            {renderEditableText(
              'recipientName',
              state.recipientName,
              'font-serif italic text-[1.25rem] sm:text-[1.6rem]',
              accentColor
            )}
            {renderEditableText(
              'wishMessage',
              state.wishMessage,
              'font-sans text-[12.5px] sm:text-[14.5px] leading-[1.7] max-w-[42ch] mx-auto',
              secondaryTextColor,
              true
            )}
            <div className="w-16 h-[1px] opacity-60" style={{ backgroundColor: theme.border }} />
            {renderEditableText(
              'senderName',
              state.senderName,
              'font-serif italic text-[1.15rem] sm:text-[1.4rem]',
              primaryTextColor
            )}
          </div>
        )}

        {state.templateId === 'postcard' && (
          <div
            className={`flex-1 grid px-[8%] py-[8%] gap-5 ${
              isPortrait ? 'grid-rows-[46%_1fr]' : 'grid-cols-[48%_1fr] items-stretch'
            }`}
          >
            {hasPhoto ? (
              <div className="w-full h-full flex items-center justify-center">
                {renderPhotoFrame('w-full h-full')}
              </div>
            ) : (
              <div
                className="w-full h-full rounded-lg flex items-center justify-center p-4 text-center"
                style={{ border: `1px dashed ${theme.border}` }}
              >
                <span className="font-serif italic text-base opacity-70" style={{ color: secondaryTextColor }}>
                  Add a holiday photo or keep minimal
                </span>
              </div>
            )}

            <div
              className={`flex flex-col justify-between text-left ${
                isPortrait ? 'pt-4 border-t' : 'pl-5 border-l'
              }`}
              style={{ borderColor: theme.border }}
            >
              <div className="space-y-2">
                {renderEditableText(
                  'yearLabel',
                  state.yearLabel,
                  'text-[10px] font-sans font-medium tracking-[0.2em] uppercase text-left',
                  accentColor
                )}
                {renderEditableText(
                  'greeting',
                  state.greeting,
                  `${headingClass} text-[1.85rem] sm:text-[2.3rem] leading-[1.06] text-left [text-wrap:balance]`,
                  primaryTextColor
                )}
                {renderEditableText(
                  'recipientName',
                  state.recipientName,
                  'font-serif italic text-[1.1rem] sm:text-[1.35rem] text-left',
                  accentColor
                )}
                {renderEditableText(
                  'wishMessage',
                  state.wishMessage,
                  'font-sans text-[11.5px] sm:text-[13px] leading-[1.6] text-left',
                  secondaryTextColor,
                  true
                )}
              </div>
              <div className="pt-2">
                {renderEditableText(
                  'senderName',
                  state.senderName,
                  'font-serif italic text-[1rem] sm:text-[1.2rem] text-left',
                  primaryTextColor
                )}
              </div>
            </div>
          </div>
        )}

        {(state.templateId === 'arch' ||
          state.templateId === 'polaroid' ||
          state.templateId === 'medallion') && (
          <div
            className={`flex-1 flex ${
              isPortrait
                ? 'flex-col items-center justify-between text-center px-[9%] py-[7.5%]'
                : 'flex-row items-center gap-7 px-[8%] py-[8%]'
            }`}
          >
            {isPortrait && (
              <div className="w-full text-center">
                {renderEditableText(
                  'yearLabel',
                  state.yearLabel,
                  'text-[10px] font-sans font-medium tracking-[0.22em] uppercase',
                  accentColor
                )}
              </div>
            )}

            {hasPhoto && (
              <div
                className={
                  isPortrait
                    ? state.templateId === 'medallion'
                      ? 'w-[54%] aspect-square my-1.5 flex items-center justify-center'
                      : 'w-[62%] h-[44%] my-1.5 flex items-center justify-center'
                    : state.templateId === 'medallion'
                      ? 'w-[42%] aspect-square shrink-0 flex items-center justify-center'
                      : 'w-[44%] h-[78%] shrink-0 flex items-center justify-center'
                }
              >
                {renderPhotoFrame(
                  state.templateId === 'medallion' ? 'w-full h-full' : 'w-full h-full',
                  state.templateId === 'polaroid'
                )}
              </div>
            )}

            <div
              className={`flex flex-col items-center text-center justify-center ${
                isPortrait ? 'w-full space-y-1.5 sm:space-y-2' : 'flex-1 space-y-2.5'
              }`}
            >
              {!isPortrait &&
                renderEditableText(
                  'yearLabel',
                  state.yearLabel,
                  'text-[10px] font-sans font-medium tracking-[0.22em] uppercase',
                  accentColor
                )}
              {renderEditableText(
                'greeting',
                state.greeting,
                `${headingClass} text-[1.95rem] sm:text-[2.55rem] leading-[1.06] [text-wrap:balance]`,
                primaryTextColor
              )}
              {renderEditableText(
                'recipientName',
                state.recipientName,
                'font-serif italic text-[1.1rem] sm:text-[1.35rem]',
                accentColor
              )}
              {renderEditableText(
                'wishMessage',
                state.wishMessage,
                'font-sans text-[11.5px] sm:text-[13px] leading-[1.58] max-w-[40ch] mx-auto',
                secondaryTextColor,
                true
              )}
              <div className="pt-1.5">
                {renderEditableText(
                  'senderName',
                  state.senderName,
                  'font-serif italic text-[1rem] sm:text-[1.2rem]',
                  primaryTextColor
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Gentle Winter Snowfall Layer */}
      {state.showSnowfall && (
        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden" aria-hidden="true">
          {SNOW_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="snowflake-particle absolute top-0 rounded-full bg-white"
              style={
                {
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  opacity: p.opacity,
                  animationDuration: `${p.duration}s`,
                  animationDelay: `${p.delay}s`,
                  '--snow-drift': `${p.drift}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Draggable / Resizable / Rotatable Festive Stickers */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        {state.stickers.map((sticker) => {
          const isSelected =
            !readOnly && selectedItem?.kind === 'sticker' && selectedItem.id === sticker.id;
          const uri = getStickerDataUri(sticker.stickerId);
          if (!uri) return null;

          return (
            <div
              key={sticker.id}
              onPointerDown={(e) => startDrag(e, 'move', 'sticker', sticker)}
              onClick={(e) => e.stopPropagation()}
              style={{
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                width: `${sticker.size}%`,
                opacity: sticker.opacity,
                transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
              }}
              className={`absolute aspect-square pointer-events-auto ${
                readOnly ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
              } ${isSelected ? 'ring-1.5 ring-[#D6B26E] ring-offset-2 ring-offset-transparent rounded-sm' : ''}`}
            >
              <img
                src={uri}
                alt="Festive sticker"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.22)]"
              />

              {isSelected && (
                <>
                  {/* Rotate handle */}
                  <button
                    type="button"
                    aria-label="Rotate sticker"
                    onPointerDown={(e) => startDrag(e, 'rotate', 'sticker', sticker)}
                    className="absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white text-stone-900 shadow-md border border-stone-200 flex items-center justify-center cursor-ew-resize hover:bg-stone-50"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  {/* Delete handle */}
                  <button
                    type="button"
                    aria-label="Delete sticker"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSticker(sticker.id);
                    }}
                    className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#8E2828] text-white shadow-md flex items-center justify-center hover:bg-[#741F1F]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {/* Resize handle */}
                  <div
                    role="button"
                    aria-label="Resize sticker"
                    onPointerDown={(e) => startDrag(e, 'resize', 'sticker', sticker)}
                    className="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-white border-2 border-[#183A2C] shadow cursor-nwse-resize"
                  />
                </>
              )}
            </div>
          );
        })}

        {/* Custom Floating Text Layers */}
        {state.customTexts.map((layer) => {
          const isSelected =
            !readOnly && selectedItem?.kind === 'text' && selectedItem.id === layer.id;

          const fontCls =
            layer.fontStyle === 'serif'
              ? 'font-serif font-semibold'
              : layer.fontStyle === 'serif-italic'
                ? 'font-serif italic font-semibold'
                : 'font-sans font-medium';

          return (
            <div
              key={layer.id}
              onPointerDown={(e) => startDrag(e, 'move', 'text', layer)}
              onClick={(e) => e.stopPropagation()}
              style={{
                left: `${layer.x}%`,
                top: `${layer.y}%`,
                transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                color: layer.color,
                fontSize: `${layer.fontSize}px`,
                textAlign: layer.align,
              }}
              className={`absolute pointer-events-auto whitespace-pre-wrap leading-tight px-2 py-1 ${fontCls} ${
                readOnly ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing'
              } ${
                isSelected
                  ? 'ring-1.5 ring-[#D6B26E] bg-black/15 rounded-sm'
                  : 'hover:ring-1 hover:ring-white/40 rounded-sm'
              }`}
            >
              {layer.text}

              {isSelected && (
                <>
                  <button
                    type="button"
                    aria-label="Rotate text"
                    onPointerDown={(e) => startDrag(e, 'rotate', 'text', layer)}
                    className="absolute -top-7 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white text-stone-900 shadow-md border border-stone-200 flex items-center justify-center cursor-ew-resize"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete custom text"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomText(layer.id);
                    }}
                    className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#8E2828] text-white shadow-md flex items-center justify-center"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div
                    role="button"
                    aria-label="Resize text"
                    onPointerDown={(e) => startDrag(e, 'resize', 'text', layer)}
                    className="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-white border-2 border-[#183A2C] shadow cursor-nwse-resize"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Drag-and-drop Photo Upload Overlay */}
      {isDragFileOver && !readOnly && (
        <div className="absolute inset-0 z-40 bg-[#183A2C]/85 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center pointer-events-none">
          <Upload className="w-9 h-9 mb-3 text-[#E2C282]" />
          <p className="font-serif text-2xl">Drop your photo here</p>
          <p className="text-xs text-white/80 mt-1">It will be placed directly into your Christmas card frame</p>
        </div>
      )}
    </div>
  );
};
