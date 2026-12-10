import { useCallback, useEffect, useState } from 'react';
import {
  Redo2,
  RotateCcw,
  Snowflake,
  Undo2,
} from 'lucide-react';
import { CardCanvas, type SelectedCanvasItem } from './components/CardCanvas';
import { EditorPanel } from './components/EditorPanel';
import { RecipientView } from './components/RecipientView';
import { ShareModal } from './components/ShareModal';
import { DEFAULT_CARD_STATE, getThemeById } from './data/cardCatalog';
import type {
  CardState,
  CustomTextLayer,
  EditorTab,
  PlacedSticker,
} from './types/card';
import {
  decodeCardFromHash,
  loadDraftFromStorage,
  processUploadedImageFile,
  saveDraftToStorage,
} from './utils/shareCodec';

const MAX_HISTORY = 30;

export default function App() {
  const [initialShared] = useState<CardState | null>(() =>
    decodeCardFromHash(window.location.hash)
  );

  const [cardState, setCardState] = useState<CardState>(() => {
    if (initialShared) return initialShared;
    return loadDraftFromStorage() ?? DEFAULT_CARD_STATE;
  });

  const [past, setPast] = useState<CardState[]>([]);
  const [future, setFuture] = useState<CardState[]>([]);

  const [activeTab, setActiveTab] = useState<EditorTab>('templates');
  const [selectedItem, setSelectedItem] = useState<SelectedCanvasItem>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isRecipientPreview, setIsRecipientPreview] = useState<boolean>(() =>
    Boolean(initialShared)
  );
  const [isFromSharedLink, setIsFromSharedLink] = useState<boolean>(() =>
    Boolean(initialShared)
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Auto-save working draft locally (skip overwriting if currently viewing a shared card before editing)
  useEffect(() => {
    if (!isFromSharedLink) {
      saveDraftToStorage(cardState);
    }
  }, [cardState, isFromSharedLink]);

  // Listen for hash changes if user pastes a shared card link
  useEffect(() => {
    const onHashChange = () => {
      const decoded = decodeCardFromHash(window.location.hash);
      if (decoded) {
        setCardState(decoded);
        setIsRecipientPreview(true);
        setIsFromSharedLink(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Commit state change with undo history
  const commitState = useCallback((updater: (prev: CardState) => CardState, recordHistory = true) => {
    setCardState((prev) => {
      const next = updater(prev);
      if (recordHistory) {
        setPast((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
        setFuture([]);
      }
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [cardState, ...f.slice(0, MAX_HISTORY - 1)]);
      setCardState(previous);
      setSelectedItem(null);
      return prevPast.slice(0, -1);
    });
  }, [cardState]);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cardState]);
      setCardState(next);
      setSelectedItem(null);
      return prevFuture.slice(1);
    });
  }, [cardState]);

  // Keyboard shortcuts for deleting selected sticker/text & undo/redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isTyping && selectedItem) {
        e.preventDefault();
        if (selectedItem.kind === 'sticker') {
          commitState((prev) => ({
            ...prev,
            stickers: prev.stickers.filter((s) => s.id !== selectedItem.id),
          }));
        } else {
          commitState((prev) => ({
            ...prev,
            customTexts: prev.customTexts.filter((t) => t.id !== selectedItem.id),
          }));
        }
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem, commitState, handleUndo, handleRedo]);

  const handleUpdateState = useCallback(
    (patch: Partial<CardState>) => {
      commitState((prev) => ({ ...prev, ...patch }));
    },
    [commitState]
  );

  const handleUpdatePhoto = useCallback(
    (patch: Partial<CardState['photo']>) => {
      commitState((prev) => ({
        ...prev,
        photo: { ...prev.photo, ...patch },
      }));
    },
    [commitState]
  );

  const handleUploadPhotoFile = useCallback(
    async (file: File) => {
      setUploadError(null);
      if (!file.type.startsWith('image/')) {
        setUploadError('Please select a JPG, PNG, or WebP image file.');
        return;
      }
      try {
        const dataUrl = await processUploadedImageFile(file);
        commitState((prev) => ({
          ...prev,
          templateId: prev.templateId === 'letterpress' ? 'arch' : prev.templateId,
          photo: {
            ...prev.photo,
            src: dataUrl,
            curatedId: null,
            showPhoto: true,
            zoom: 1,
            offsetX: 0,
            offsetY: 0,
          },
        }));
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Unable to load that image.');
      }
    },
    [commitState]
  );

  const handleAddSticker = useCallback(
    (stickerId: string) => {
      const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const offset = (cardState.stickers.length % 5) * 4;
      const newSticker: PlacedSticker = {
        id,
        stickerId,
        x: 50 + offset - 8,
        y: 30 + offset,
        size: 16,
        rotation: 0,
        opacity: 1,
      };
      commitState((prev) => ({
        ...prev,
        stickers: [...prev.stickers, newSticker],
      }));
      setSelectedItem({ kind: 'sticker', id });
    },
    [cardState.stickers.length, commitState]
  );

  const handleUpdateSticker = useCallback((id: string, patch: Partial<PlacedSticker>) => {
    setCardState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const handleDeleteSticker = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        stickers: prev.stickers.filter((s) => s.id !== id),
      }));
      setSelectedItem((curr) => (curr?.kind === 'sticker' && curr.id === id ? null : curr));
    },
    [commitState]
  );

  const handleAddCustomText = useCallback(() => {
    const theme = getThemeById(cardState.themeId);
    const id = `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newLayer: CustomTextLayer = {
      id,
      text: 'With love at Christmas',
      x: 50,
      y: 22,
      fontSize: 22,
      rotation: 0,
      fontStyle: 'serif-italic',
      color: cardState.templateId === 'keepsake' || theme.isDark ? '#FAF7F0' : '#17231C',
      align: 'center',
    };
    commitState((prev) => ({
      ...prev,
      customTexts: [...prev.customTexts, newLayer],
    }));
    setSelectedItem({ kind: 'text', id });
  }, [cardState.themeId, cardState.templateId, commitState]);

  const handleUpdateCustomText = useCallback((id: string, patch: Partial<CustomTextLayer>) => {
    setCardState((prev) => ({
      ...prev,
      customTexts: prev.customTexts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const handleDeleteCustomText = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        customTexts: prev.customTexts.filter((t) => t.id !== id),
      }));
      setSelectedItem((curr) => (curr?.kind === 'text' && curr.id === id ? null : curr));
    },
    [commitState]
  );

  const handleResetCard = useCallback(() => {
    commitState(() => DEFAULT_CARD_STATE);
    setSelectedItem(null);
  }, [commitState]);

  if (isRecipientPreview) {
    return (
      <RecipientView
        state={cardState}
        isFromSharedLink={isFromSharedLink}
        onExitPreview={() => {
          setIsRecipientPreview(false);
          setIsFromSharedLink(false);
          if (window.location.hash.startsWith('#card=')) {
            window.history.replaceState(null, '', window.location.pathname);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#171715]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="h-16 px-5 sm:px-8 bg-white border-b border-[#E5E5E1] flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('templates');
          }}
          className="font-serif text-2xl font-semibold tracking-tight text-[#171715] whitespace-nowrap shrink-0"
        >
          Noel Press
        </a>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Studio navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A5A55]"
        >
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`hover:text-[#171715] transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'templates' ? 'text-[#183A2C] underline underline-offset-8 decoration-1' : ''
            }`}
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('themes')}
            className={`hover:text-[#171715] transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'themes' ? 'text-[#183A2C] underline underline-offset-8 decoration-1' : ''
            }`}
          >
            Themes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`hover:text-[#171715] transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'text' ? 'text-[#183A2C] underline underline-offset-8 decoration-1' : ''
            }`}
          >
            Wishes
          </button>
          <button
            type="button"
            onClick={() => setIsRecipientPreview(true)}
            className="hover:text-[#171715] transition-colors whitespace-nowrap shrink-0"
          >
            Preview Card
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setSelectedItem(null);
              setIsShareOpen(true);
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-[#183A2C] hover:bg-[#122D22] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#183A2C] focus-visible:ring-offset-2"
          >
            Export & Share
          </button>
        </div>
      </header>

      {/* Main Split Studio Workspace */}
      <div id="studio" className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left / Center Stage: Interactive Card Easel */}
        <main className="flex-1 flex flex-col bg-[#F1F1ED] min-w-0">
          {/* Quiet Workspace Toolbar */}
          <div className="px-5 sm:px-8 py-3 border-b border-[#E5E5E1] bg-[#F7F7F5] flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-[#60605B]">
              <span className="font-medium text-[#171715]">Holiday Card Studio</span>
              <span aria-hidden="true">·</span>
              <span>Click any text on the card to edit</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={past.length === 0}
                title="Undo"
                aria-label="Undo last change"
                className="p-2 rounded-md text-[#4A4A46] hover:bg-white hover:text-[#171715] disabled:opacity-35 transition-colors"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={future.length === 0}
                title="Redo"
                aria-label="Redo last change"
                className="p-2 rounded-md text-[#4A4A46] hover:bg-white hover:text-[#171715] disabled:opacity-35 transition-colors"
              >
                <Redo2 className="w-4 h-4" />
              </button>

              <span className="w-px h-4 bg-[#DCDCD6] mx-1" aria-hidden="true" />

              <button
                type="button"
                onClick={() => handleUpdateState({ showSnowfall: !cardState.showSnowfall })}
                aria-pressed={cardState.showSnowfall}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  cardState.showSnowfall
                    ? 'bg-[#183A2C] text-white'
                    : 'text-[#4A4A46] hover:bg-white'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5" />
                Snow
              </button>

              <button
                type="button"
                onClick={handleResetCard}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#5A5A55] hover:text-[#171715] hover:bg-white rounded-md transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Centered Tactile Card Stage */}
          <div
            onClick={() => setSelectedItem(null)}
            className="flex-1 flex items-center justify-center p-5 sm:p-8 lg:p-10 overflow-y-auto"
          >
            <CardCanvas
              state={cardState}
              selectedItem={selectedItem}
              onSelectItem={setSelectedItem}
              onUpdateSticker={handleUpdateSticker}
              onDeleteSticker={handleDeleteSticker}
              onUpdateCustomText={handleUpdateCustomText}
              onDeleteCustomText={handleDeleteCustomText}
              onUpdateField={(field, value) => handleUpdateState({ [field]: value })}
              onFocusTextSection={() => setActiveTab('text')}
              onDropPhotoFile={handleUploadPhotoFile}
            />
          </div>
        </main>

        {/* Right Studio Inspector Panel */}
        <EditorPanel
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          state={cardState}
          selectedItem={selectedItem}
          onUpdateState={handleUpdateState}
          onUpdatePhoto={handleUpdatePhoto}
          onUploadPhotoFile={handleUploadPhotoFile}
          onAddSticker={handleAddSticker}
          onUpdateSticker={handleUpdateSticker}
          onDeleteSticker={handleDeleteSticker}
          onAddCustomText={handleAddCustomText}
          onUpdateCustomText={handleUpdateCustomText}
          onDeleteCustomText={handleDeleteCustomText}
          uploadError={uploadError}
        />
      </div>

      {/* Instant Download & Share Modal */}
      <ShareModal
        isOpen={isShareOpen}
        state={cardState}
        onClose={() => setIsShareOpen(false)}
        onOpenPreview={() => setIsRecipientPreview(true)}
      />
    </div>
  );
}
