import React, { useState } from 'react';
import { ArrowLeft, Download, MailOpen, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { getThemeById } from '../data/cardCatalog';
import { getStickerDataUri } from '../data/stickers';
import type { CardState } from '../types/card';
import { downloadCardFile } from '../utils/exportCard';
import { CardCanvas } from './CardCanvas';

interface RecipientViewProps {
  state: CardState;
  isFromSharedLink: boolean;
  onExitPreview: () => void;
}

export const RecipientView: React.FC<RecipientViewProps> = ({
  state,
  isFromSharedLink,
  onExitPreview,
}) => {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const theme = getThemeById(state.themeId);
  const sealUri = getStickerDataUri('wax-seal');

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCardFile(state, 'png');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111C17] text-[#F7F4EE] flex flex-col">
      {/* Clean Minimal Top Controls */}
      <header className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-white/10">
        <button
          type="button"
          onClick={onExitPreview}
          className="inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          {isFromSharedLink ? 'Create Your Own Card' : 'Back to Editor'}
        </button>

        <div className="flex items-center gap-3 shrink-0">
          {isEnvelopeOpen && (
            <button
              type="button"
              onClick={() => setIsEnvelopeOpen(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white/80 hover:text-white border border-white/15 rounded-md transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Close Envelope
            </button>
          )}
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#111C17] bg-[#E3C178] hover:bg-[#ECD094] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Saving...' : 'Download PNG'}
          </button>
        </div>
      </header>

      {/* Presentation Stage */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 py-10">
        {!isEnvelopeOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[520px] flex flex-col items-center text-center"
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[#E3C178] mb-3">
              A Christmas Card Has Arrived
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF6EE] mb-8 [text-wrap:balance]">
              {state.recipientName || 'Holiday Greetings'}
            </h1>

            {/* Tactile Linen Holiday Envelope */}
            <button
              type="button"
              onClick={() => setIsEnvelopeOpen(true)}
              className="group relative w-full aspect-[16/10] rounded-lg overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.5)] border border-[#D6B26E]/35 text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3C178]"
              style={{
                background: theme.isDark ? theme.bgGradient : 'linear-gradient(155deg, #1E3E31 0%, #12281F 100%)',
              }}
            >
              {/* Envelope flap geometric fold */}
              <svg
                viewBox="0 0 600 375"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <polygon
                  points="0,0 600,0 300,210"
                  fill="rgba(255,255,255,0.06)"
                  stroke="rgba(214,178,110,0.42)"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="375"
                  x2="225"
                  y2="160"
                  stroke="rgba(214,178,110,0.22)"
                  strokeWidth="1"
                />
                <line
                  x1="600"
                  y1="375"
                  x2="375"
                  y2="160"
                  stroke="rgba(214,178,110,0.22)"
                  strokeWidth="1"
                />
              </svg>

              {/* Interactive Wax Seal Center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
                  <img
                    src={sealUri}
                    alt="Break wax seal to open card"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#F5EFE2]/90 tracking-wide">
                  <MailOpen className="w-3.5 h-3.5 text-[#E3C178]" />
                  Click to open card
                </span>
              </div>

              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[11px] text-white/65">
                <span className="font-serif italic text-sm text-white/85 truncate">
                  {state.senderName}
                </span>
                <span className="uppercase tracking-[0.16em] shrink-0">{state.yearLabel}</span>
              </div>
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex flex-col items-center"
          >
            <CardCanvas
              state={state}
              readOnly
              selectedItem={null}
              onSelectItem={() => {}}
              onUpdateSticker={() => {}}
              onDeleteSticker={() => {}}
              onUpdateCustomText={() => {}}
              onDeleteCustomText={() => {}}
            />
            <div className="mt-6 flex items-center gap-4 text-xs text-white/65">
              <span>{state.senderName}</span>
              <span aria-hidden="true">·</span>
              <span>{state.yearLabel}</span>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};
