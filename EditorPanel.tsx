import React, { useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CARD_TEMPLATES,
  CARD_THEMES,
  CURATED_PHOTOS,
  WISH_PRESETS,
} from '../data/cardCatalog';
import {
  getStickerDataUri,
  STICKER_CATEGORIES,
  STICKER_LIBRARY,
  type StickerCategory,
} from '../data/stickers';
import type {
  CardState,
  CustomTextLayer,
  EditorTab,
  PhotoFrameStyle,
  PlacedSticker,
  TypographyMood,
} from '../types/card';
import type { SelectedCanvasItem } from './CardCanvas';

interface EditorPanelProps {
  activeTab: EditorTab;
  onChangeTab: (tab: EditorTab) => void;
  state: CardState;
  selectedItem: SelectedCanvasItem;
  onUpdateState: (patch: Partial<CardState>) => void;
  onUpdatePhoto: (patch: Partial<CardState['photo']>) => void;
  onUploadPhotoFile: (file: File) => void;
  onAddSticker: (stickerId: string) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onDeleteSticker: (id: string) => void;
  onAddCustomText: () => void;
  onUpdateCustomText: (id: string, patch: Partial<CustomTextLayer>) => void;
  onDeleteCustomText: (id: string) => void;
  uploadError: string | null;
}

const FRAME_STYLES: { id: PhotoFrameStyle; label: string }[] = [
  { id: 'default', label: 'Template' },
  { id: 'arch', label: 'Arch' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'circle', label: 'Circle' },
  { id: 'stamp', label: 'Postage' },
  { id: 'rounded', label: 'Rounded' },
];

const TYPOGRAPHY_MOODS: { id: TypographyMood; label: string; sample: string }[] = [
  { id: 'editorial', label: 'Editorial Serif', sample: 'Merry' },
  { id: 'italic-classic', label: 'Calligraphic', sample: 'Merry' },
  { id: 'modern-clean', label: 'Modern Sans', sample: 'Merry' },
];

const CUSTOM_TEXT_COLORS = ['#FAF7F0', '#E2C282', '#17231C', '#9E272B', '#C9DBE9'];

export const EditorPanel: React.FC<EditorPanelProps> = ({
  activeTab,
  onChangeTab,
  state,
  selectedItem,
  onUpdateState,
  onUpdatePhoto,
  onUploadPhotoFile,
  onAddSticker,
  onUpdateSticker,
  onDeleteSticker,
  onAddCustomText,
  onUpdateCustomText,
  onDeleteCustomText,
  uploadError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stickerFilter, setStickerFilter] = useState<'all' | StickerCategory>('all');

  const selectedSticker =
    selectedItem?.kind === 'sticker'
      ? state.stickers.find((s) => s.id === selectedItem.id) ?? null
      : null;

  const selectedCustomText =
    selectedItem?.kind === 'text'
      ? state.customTexts.find((t) => t.id === selectedItem.id) ?? null
      : null;

  const filteredStickers =
    stickerFilter === 'all'
      ? STICKER_LIBRARY
      : STICKER_LIBRARY.filter((s) => s.category === stickerFilter);

  const tabs: { id: EditorTab; label: string }[] = [
    { id: 'templates', label: 'Templates' },
    { id: 'themes', label: 'Themes' },
    { id: 'text', label: 'Wishes' },
    { id: 'media', label: 'Photos & Stickers' },
  ];

  return (
    <aside className="w-full lg:w-[416px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-[#E5E5E1] flex flex-col lg:h-[calc(100vh-64px)]">
      {/* Segmented Inspector Tabs */}
      <div className="px-5 pt-4 pb-3 border-b border-[#ECECE8] shrink-0">
        <div
          role="tablist"
          aria-label="Card customization sections"
          className="grid grid-cols-4 gap-1 p-1 bg-[#F2F2EE] rounded-lg"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`px-2 py-2 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#183A2C] ${
                  isActive
                    ? 'bg-white text-[#171715] shadow-xs'
                    : 'text-[#60605B] hover:text-[#171715]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Selected Sticker / Text Inspector */}
      {(selectedSticker || selectedCustomText) && (
        <div className="px-5 py-3.5 bg-[#F7F7F3] border-b border-[#E5E5E1] shrink-0 space-y-3">
          {selectedSticker && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#171715]">Selected Sticker</span>
                <button
                  type="button"
                  onClick={() => onDeleteSticker(selectedSticker.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#8E2828] hover:underline whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                    <span>Size</span>
                    <span>{Math.round(selectedSticker.size)}%</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={40}
                    step={0.5}
                    value={selectedSticker.size}
                    onChange={(e) =>
                      onUpdateSticker(selectedSticker.id, { size: Number(e.target.value) })
                    }
                    className="w-full accent-[#183A2C]"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                    <span>Rotation</span>
                    <span>{Math.round(selectedSticker.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={selectedSticker.rotation}
                    onChange={(e) =>
                      onUpdateSticker(selectedSticker.id, { rotation: Number(e.target.value) })
                    }
                    className="w-full accent-[#183A2C]"
                  />
                </label>
              </div>
            </>
          )}

          {selectedCustomText && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#171715]">Custom Text Layer</span>
                <button
                  type="button"
                  onClick={() => onDeleteCustomText(selectedCustomText.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#8E2828] hover:underline whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <input
                type="text"
                value={selectedCustomText.text}
                onChange={(e) =>
                  onUpdateCustomText(selectedCustomText.id, { text: e.target.value })
                }
                placeholder="Write custom caption or note"
                className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD6] rounded-md focus:outline-none focus:border-[#183A2C]"
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                    <span>Font Size</span>
                    <span>{selectedCustomText.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={48}
                    value={selectedCustomText.fontSize}
                    onChange={(e) =>
                      onUpdateCustomText(selectedCustomText.id, {
                        fontSize: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#183A2C]"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                    <span>Rotation</span>
                    <span>{Math.round(selectedCustomText.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    value={selectedCustomText.rotation}
                    onChange={(e) =>
                      onUpdateCustomText(selectedCustomText.id, {
                        rotation: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#183A2C]"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(['serif', 'serif-italic', 'sans'] as const).map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => onUpdateCustomText(selectedCustomText.id, { fontStyle: fs })}
                      className={`px-2 py-1 text-[11px] rounded border transition-colors ${
                        selectedCustomText.fontStyle === fs
                          ? 'bg-[#183A2C] text-white border-[#183A2C]'
                          : 'bg-white text-[#4A4A46] border-[#DCDCD6]'
                      }`}
                    >
                      {fs === 'serif' ? 'Serif' : fs === 'serif-italic' ? 'Italic' : 'Sans'}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {CUSTOM_TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Set text color ${hex}`}
                      onClick={() => onUpdateCustomText(selectedCustomText.id, { color: hex })}
                      className={`w-5 h-5 rounded-full border ${
                        selectedCustomText.color === hex
                          ? 'ring-2 ring-[#183A2C] ring-offset-1 border-stone-400'
                          : 'border-stone-300'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto studio-scroll px-5 py-5 space-y-6">
        {/* TAB 1: TEMPLATES */}
        {activeTab === 'templates' && (
          <>
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Card Layout</h2>
                <span className="text-xs text-[#6E6E68]">6 curated styles</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {CARD_TEMPLATES.map((tpl) => {
                  const isActive = state.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        onUpdateState({
                          templateId: tpl.id,
                          photo: {
                            ...state.photo,
                            frameStyle: 'default',
                            showPhoto: tpl.supportsPhoto ? true : state.photo.showPhoto,
                          },
                        })
                      }
                      className={`group text-left p-3 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#183A2C] ${
                        isActive
                          ? 'border-[#183A2C] bg-[#F5F8F6]'
                          : 'border-[#E5E5E1] bg-white hover:border-[#BDBDB6]'
                      }`}
                    >
                      {/* Clean wireframe thumbnail showing template geometry */}
                      <div className="w-full aspect-[4/3] mb-2.5 rounded bg-[#F2F2EE] border border-[#E5E5E1] p-2.5 flex flex-col items-center justify-center overflow-hidden">
                        {tpl.id === 'arch' && (
                          <>
                            <div className="w-8 h-9 rounded-t-full bg-[#183A2C]/25 border border-[#183A2C]/40 mb-1.5" />
                            <div className="w-12 h-1.5 rounded-xs bg-[#183A2C]/55 mb-1" />
                            <div className="w-9 h-1 rounded-xs bg-[#183A2C]/25" />
                          </>
                        )}
                        {tpl.id === 'postcard' && (
                          <div className="w-full h-full grid grid-cols-2 gap-2 items-center">
                            <div className="h-full rounded-xs bg-[#183A2C]/25 border border-[#183A2C]/35" />
                            <div className="space-y-1.5">
                              <div className="w-full h-1.5 bg-[#183A2C]/55 rounded-xs" />
                              <div className="w-4/5 h-1 bg-[#183A2C]/25 rounded-xs" />
                              <div className="w-3/5 h-1 bg-[#183A2C]/25 rounded-xs" />
                            </div>
                          </div>
                        )}
                        {tpl.id === 'keepsake' && (
                          <div className="w-full h-full rounded-xs bg-gradient-to-b from-[#183A2C]/20 to-[#183A2C]/65 flex flex-col justify-end items-center p-2">
                            <div className="w-12 h-1.5 bg-white/90 rounded-xs mb-1" />
                            <div className="w-8 h-1 bg-white/60 rounded-xs" />
                          </div>
                        )}
                        {tpl.id === 'polaroid' && (
                          <>
                            <div className="w-10 h-11 bg-white border border-stone-300 shadow-xs p-1 pb-2.5 -rotate-3 mb-1">
                              <div className="w-full h-full bg-[#183A2C]/25" />
                            </div>
                            <div className="w-11 h-1 bg-[#183A2C]/45 rounded-xs" />
                          </>
                        )}
                        {tpl.id === 'letterpress' && (
                          <div className="w-full h-full border border-[#183A2C]/30 flex flex-col items-center justify-center gap-1.5 p-2">
                            <div className="w-5 h-0.5 bg-[#183A2C]/50" />
                            <div className="w-14 h-2 bg-[#183A2C]/60 rounded-xs" />
                            <div className="w-10 h-1 bg-[#183A2C]/25 rounded-xs" />
                          </div>
                        )}
                        {tpl.id === 'medallion' && (
                          <>
                            <div className="w-9 h-9 rounded-full bg-[#183A2C]/25 border border-[#183A2C]/40 mb-1.5" />
                            <div className="w-12 h-1.5 bg-[#183A2C]/55 rounded-xs mb-1" />
                            <div className="w-8 h-1 bg-[#183A2C]/25 rounded-xs" />
                          </>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-medium text-[#171715] truncate">
                          {tpl.name}
                        </span>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#183A2C] shrink-0" />}
                      </div>
                      <p className="text-[11.5px] text-[#6A6A64] leading-snug mt-0.5 line-clamp-2">
                        {tpl.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="pt-4 border-t border-[#ECECE8] space-y-3">
              <h3 className="text-sm font-medium text-[#171715]">Card Format & Finishes</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateState({ orientation: 'portrait' })}
                  className={`py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    state.orientation === 'portrait'
                      ? 'bg-[#183A2C] text-white border-[#183A2C]'
                      : 'bg-white text-[#4A4A46] border-[#DCDCD6] hover:border-[#A8A8A0]'
                  }`}
                >
                  Portrait (4:5)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateState({ orientation: 'landscape' })}
                  className={`py-2.5 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    state.orientation === 'landscape'
                      ? 'bg-[#183A2C] text-white border-[#183A2C]'
                      : 'bg-white text-[#4A4A46] border-[#DCDCD6] hover:border-[#A8A8A0]'
                  }`}
                >
                  Landscape (4:3)
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center justify-between py-1.5 cursor-pointer">
                  <span className="text-sm text-[#353531]">Stationery Border Frame</span>
                  <input
                    type="checkbox"
                    checked={state.showBorderOrnament}
                    onChange={(e) => onUpdateState({ showBorderOrnament: e.target.checked })}
                    className="w-4 h-4 accent-[#183A2C] rounded"
                  />
                </label>
                <label className="flex items-center justify-between py-1.5 cursor-pointer">
                  <span className="text-sm text-[#353531]">Gentle Snowfall Preview</span>
                  <input
                    type="checkbox"
                    checked={state.showSnowfall}
                    onChange={(e) => onUpdateState({ showSnowfall: e.target.checked })}
                    className="w-4 h-4 accent-[#183A2C] rounded"
                  />
                </label>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: THEMES */}
        {activeTab === 'themes' && (
          <>
            <section className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Fine Paper Palettes</h2>
                <span className="text-xs text-[#6E6E68]">Matte & velvet</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {CARD_THEMES.filter((t) => t.category === 'paper').map((theme) => {
                  const isActive = state.themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateState({ themeId: theme.id, accentOverride: null })}
                      className={`flex items-center justify-between p-2.5 rounded-lg border transition-colors text-left ${
                        isActive
                          ? 'border-[#183A2C] bg-[#F5F8F6]'
                          : 'border-[#E5E5E1] hover:border-[#BDBDB6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-md shrink-0 border border-black/10 flex items-center justify-center"
                          style={{ background: theme.bgGradient }}
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: theme.accent }}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#171715] truncate">
                            {theme.name}
                          </div>
                          <div className="text-xs text-[#6A6A64]">
                            {theme.isDark ? 'Deep evening stock' : 'Light cotton rag'}
                          </div>
                        </div>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-[#183A2C] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="pt-4 border-t border-[#ECECE8] space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Photographic Backdrops</h2>
                <span className="text-xs text-[#6E6E68]">Atmospheric scenes</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {CARD_THEMES.filter((t) => t.category === 'photographic').map((theme) => {
                  const isActive = state.themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateState({ themeId: theme.id, accentOverride: null })}
                      className={`group rounded-lg overflow-hidden border text-left transition-all ${
                        isActive
                          ? 'border-[#183A2C] ring-2 ring-[#183A2C]/25'
                          : 'border-[#E5E5E1] hover:border-[#B5B5AE]'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full relative overflow-hidden bg-stone-800">
                        {theme.backgroundImage && (
                          <img
                            src={theme.backgroundImage}
                            alt={theme.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute bottom-2 left-2 right-2 text-[11px] font-medium text-white leading-tight">
                          {theme.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="pt-4 border-t border-[#ECECE8] space-y-3">
              <h3 className="text-sm font-medium text-[#171715]">Accent Foil & Ink</h3>
              <div className="flex flex-wrap gap-2">
                {ACCENT_SWATCHES.map((swatch) => {
                  const isActive = state.accentOverride === swatch.value;
                  return (
                    <button
                      key={swatch.label}
                      type="button"
                      onClick={() => onUpdateState({ accentOverride: swatch.value })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'border-[#183A2C] bg-[#F5F8F6] text-[#171715]'
                          : 'border-[#E5E5E1] text-[#555550] hover:border-[#BDBDB6]'
                      }`}
                    >
                      {swatch.value && (
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: swatch.value }}
                        />
                      )}
                      {swatch.label}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* TAB 3: TEXT & WISHES */}
        {activeTab === 'text' && (
          <>
            <section className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Personalize Greeting</h2>
                <span className="text-xs text-[#6E6E68]">Live sync</span>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4A4A46]">Holiday Headline</span>
                <input
                  type="text"
                  value={state.greeting}
                  onChange={(e) => onUpdateState({ greeting: e.target.value })}
                  placeholder="Merry Christmas"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD6] rounded-lg focus:outline-none focus:border-[#183A2C]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#4A4A46]">Recipient Name</span>
                <input
                  type="text"
                  value={state.recipientName}
                  onChange={(e) => onUpdateState({ recipientName: e.target.value })}
                  placeholder="Dear Clara & Julian,"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD6] rounded-lg focus:outline-none focus:border-[#183A2C]"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-[#4A4A46]">Personalized Holiday Wish</span>
                  <span className="text-[11px] text-[#7A7A73] tabular-nums">
                    {state.wishMessage.length} chars
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={state.wishMessage}
                  onChange={(e) => onUpdateState({ wishMessage: e.target.value })}
                  placeholder="Write your personalized Christmas message..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD6] rounded-lg focus:outline-none focus:border-[#183A2C] resize-y leading-relaxed"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#4A4A46]">Signed From</span>
                  <input
                    type="text"
                    value={state.senderName}
                    onChange={(e) => onUpdateState({ senderName: e.target.value })}
                    placeholder="Warmly, The Vance Family"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD6] rounded-lg focus:outline-none focus:border-[#183A2C]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#4A4A46]">Date / Kicker</span>
                  <input
                    type="text"
                    value={state.yearLabel}
                    onChange={(e) => onUpdateState({ yearLabel: e.target.value })}
                    placeholder="December 2026"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD6] rounded-lg focus:outline-none focus:border-[#183A2C]"
                  />
                </label>
              </div>
            </section>

            {/* Curated Wish Ideas */}
            <section className="pt-4 border-t border-[#ECECE8] space-y-2.5">
              <h3 className="text-sm font-medium text-[#171715]">Quick Wish Inspirations</h3>
              <div className="flex flex-wrap gap-1.5">
                {WISH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdateState({
                        greeting: preset.greeting,
                        wishMessage: preset.wish,
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E2DC] bg-[#FAF9F7] text-[#33332F] hover:border-[#183A2C] hover:text-[#183A2C] transition-colors whitespace-nowrap"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Typography Mood */}
            <section className="pt-4 border-t border-[#ECECE8] space-y-2.5">
              <h3 className="text-sm font-medium text-[#171715]">Lettering Style</h3>
              <div className="grid grid-cols-3 gap-2">
                {TYPOGRAPHY_MOODS.map((mood) => {
                  const isActive = state.typographyMood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => onUpdateState({ typographyMood: mood.id })}
                      className={`p-2.5 rounded-lg border text-center transition-colors ${
                        isActive
                          ? 'border-[#183A2C] bg-[#F5F8F6]'
                          : 'border-[#E5E5E1] hover:border-[#BDBDB6]'
                      }`}
                    >
                      <div
                        className={`text-lg text-[#171715] ${
                          mood.id === 'italic-classic'
                            ? 'font-serif italic font-semibold'
                            : mood.id === 'modern-clean'
                              ? 'font-sans font-semibold'
                              : 'font-serif font-semibold'
                        }`}
                      >
                        {mood.sample}
                      </div>
                      <div className="text-[11px] text-[#666660] mt-0.5 truncate">{mood.label}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Add Floating Custom Text Box */}
            <section className="pt-4 border-t border-[#ECECE8] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-[#171715]">Extra Custom Text</h3>
                <button
                  type="button"
                  onClick={onAddCustomText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#183A2C] hover:bg-[#122D22] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Text Box
                </button>
              </div>
              <p className="text-xs text-[#6A6A64]">
                Place movable notes, dates, or quotes anywhere on your card. Click any layer on the card to drag, resize, or rotate.
              </p>
              {state.customTexts.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {state.customTexts.map((txt) => (
                    <div
                      key={txt.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#E5E5E1] bg-[#FAF9F7]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Type className="w-3.5 h-3.5 text-[#666660] shrink-0" />
                        <span className="text-xs text-[#171715] truncate">{txt.text}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomText(txt.id)}
                        aria-label="Delete text layer"
                        className="text-[#8E2828] hover:text-[#661A1A] p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* TAB 4: PHOTOS & STICKERS */}
        {activeTab === 'media' && (
          <>
            <section className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Card Photo</h2>
                <label className="inline-flex items-center gap-2 text-xs text-[#4A4A46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.photo.showPhoto}
                    onChange={(e) => onUpdatePhoto({ showPhoto: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#183A2C]"
                  />
                  Show photo
                </label>
              </div>

              {/* Upload Drop Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadPhotoFile(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3.5 px-4 rounded-lg border border-dashed border-[#BDBDB6] bg-[#FAF9F7] hover:border-[#183A2C] hover:bg-[#F5F8F6] transition-colors flex items-center justify-center gap-2.5 text-sm font-medium text-[#171715]"
              >
                <Upload className="w-4 h-4 text-[#183A2C]" />
                Upload Your Own Photo
              </button>
              {uploadError && (
                <p className="text-xs text-[#8E2828]" role="alert">
                  {uploadError}
                </p>
              )}

              {/* Curated Gallery */}
              <div className="space-y-2">
                <span className="text-xs text-[#6A6A64]">Or choose from seasonal photography</span>
                <div className="grid grid-cols-3 gap-2">
                  {CURATED_PHOTOS.map((photo) => {
                    const isSelected = state.photo.showPhoto && state.photo.curatedId === photo.id;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() =>
                          onUpdatePhoto({
                            src: photo.src,
                            curatedId: photo.id,
                            caption: photo.caption,
                            showPhoto: true,
                            zoom: 1,
                            offsetX: 0,
                            offsetY: 0,
                          })
                        }
                        className={`relative aspect-[4/3] rounded-md overflow-hidden border transition-all ${
                          isSelected
                            ? 'border-[#183A2C] ring-2 ring-[#183A2C]/30'
                            : 'border-[#E5E5E1] hover:border-[#A8A8A0]'
                        }`}
                      >
                        <img
                          src={photo.src}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-1.5 py-1 text-[10px] text-white font-medium truncate">
                          {photo.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Photo Framing & Adjustments */}
              {state.photo.showPhoto && state.photo.src && (
                <div className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-[#4A4A46]">Frame Shape</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {FRAME_STYLES.map((fs) => (
                        <button
                          key={fs.id}
                          type="button"
                          onClick={() => onUpdatePhoto({ frameStyle: fs.id })}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                            state.photo.frameStyle === fs.id
                              ? 'bg-[#183A2C] text-white border-[#183A2C]'
                              : 'bg-white text-[#4A4A46] border-[#E2E2DC] hover:border-[#A8A8A0]'
                          }`}
                        >
                          {fs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(state.photo.frameStyle === 'polaroid' || state.templateId === 'polaroid') && (
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#4A4A46]">Polaroid Caption</span>
                      <input
                        type="text"
                        value={state.photo.caption}
                        onChange={(e) => onUpdatePhoto({ caption: e.target.value })}
                        placeholder="Warm evenings by the fire"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#DCDCD6] rounded-md focus:outline-none focus:border-[#183A2C]"
                      />
                    </label>
                  )}

                  <div className="grid grid-cols-3 gap-2.5">
                    <label className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                        <span>Zoom</span>
                        <span>{state.photo.zoom.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2.2}
                        step={0.05}
                        value={state.photo.zoom}
                        onChange={(e) => onUpdatePhoto({ zoom: Number(e.target.value) })}
                        className="w-full accent-[#183A2C]"
                      />
                    </label>
                    <label className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                        <span>Pan X</span>
                        <span>{state.photo.offsetX}</span>
                      </div>
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        step={1}
                        value={state.photo.offsetX}
                        onChange={(e) => onUpdatePhoto({ offsetX: Number(e.target.value) })}
                        className="w-full accent-[#183A2C]"
                      />
                    </label>
                    <label className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#5B5B56] tabular-nums">
                        <span>Pan Y</span>
                        <span>{state.photo.offsetY}</span>
                      </div>
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        step={1}
                        value={state.photo.offsetY}
                        onChange={(e) => onUpdatePhoto({ offsetY: Number(e.target.value) })}
                        className="w-full accent-[#183A2C]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </section>

            {/* Festive Stickers Tray */}
            <section className="pt-5 border-t border-[#ECECE8] space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold text-[#171715]">Festive Stickers</h2>
                <span className="text-xs text-[#6E6E68]">Click to place</span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {STICKER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setStickerFilter(cat.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      stickerFilter === cat.id
                        ? 'bg-[#183A2C] text-white'
                        : 'bg-[#F2F2EE] text-[#555550] hover:text-[#171715]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {filteredStickers.map((sticker) => (
                  <button
                    key={sticker.id}
                    type="button"
                    onClick={() => onAddSticker(sticker.id)}
                    title={`Add ${sticker.name}`}
                    className="group flex flex-col items-center justify-center p-2 rounded-lg border border-[#ECECE8] bg-[#FAF9F7] hover:border-[#183A2C] hover:bg-white transition-all"
                  >
                    <img
                      src={getStickerDataUri(sticker.id)}
                      alt={sticker.name}
                      className="w-11 h-11 object-contain group-hover:scale-105 transition-transform"
                    />
                    <span className="mt-1 text-[10px] text-[#555550] truncate w-full text-center">
                      {sticker.name}
                    </span>
                  </button>
                ))}
              </div>

              {state.stickers.length > 0 && (
                <div className="flex items-center justify-between pt-2 text-xs text-[#6A6A64]">
                  <span className="tabular-nums">
                    {state.stickers.length} sticker{state.stickers.length === 1 ? '' : 's'} on card
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateState({ stickers: [] })}
                    className="inline-flex items-center gap-1 text-[#8E2828] hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear stickers
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Subtle Footer Tip */}
      <div className="px-5 py-3 border-t border-[#ECECE8] bg-[#FAF9F7] text-[11.5px] text-[#6A6A64] flex items-center justify-between shrink-0">
        <span>Drag stickers or drop photos onto card</span>
        <span className="inline-flex items-center gap-1 text-[#183A2C] font-medium">
          <ImagePlus className="w-3.5 h-3.5" />
          Auto-saved
        </span>
      </div>
    </aside>
  );
};
