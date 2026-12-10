import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Mail,
  Share2,
  X,
} from 'lucide-react';
import type { CardState } from '../types/card';
import { downloadCardFile, exportCardBlob, renderCardToCanvas } from '../utils/exportCard';
import { buildShareableCardUrl } from '../utils/shareCodec';

interface ShareModalProps {
  isOpen: boolean;
  state: CardState;
  onClose: () => void;
  onOpenPreview: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  state,
  onClose,
  onOpenPreview,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = useMemo(() => (isOpen ? buildShareableCardUrl(state) : ''), [isOpen, state]);
  const hasCustomUploadedPhoto = Boolean(
    state.photo.showPhoto && state.photo.src && !state.photo.curatedId
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsRendering(true);
    setFeedback(null);
    setCopiedLink(false);

    renderCardToCanvas(state)
      .then((canvas) => {
        if (!active) return;
        setPreviewUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        if (!active) return;
        setFeedback({ type: 'error', message: 'Preview could not be generated. Try downloading directly.' });
      })
      .finally(() => {
        if (active) setIsRendering(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, state]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownload = async (format: 'png' | 'jpeg') => {
    setBusyAction(format);
    setFeedback(null);
    try {
      await downloadCardFile(state, format);
      setFeedback({
        type: 'success',
        message: `Downloaded high-resolution ${format.toUpperCase()} card.`,
      });
    } catch {
      setFeedback({ type: 'error', message: 'Download failed. Please try again.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyImage = async () => {
    setBusyAction('copy-image');
    setFeedback(null);
    try {
      const blob = await exportCardBlob(state, 'png');
      if (navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setFeedback({
          type: 'success',
          message: 'Card image copied — paste directly into Messages, Mail, or WhatsApp.',
        });
      } else {
        await downloadCardFile(state, 'png');
        setFeedback({
          type: 'success',
          message: 'Clipboard image copy is unsupported in this browser; downloaded PNG instead.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not copy image to clipboard. Use Download PNG instead.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleNativeShare = async () => {
    setBusyAction('native-share');
    setFeedback(null);
    try {
      const blob = await exportCardBlob(state, 'png');
      const file = new File([blob], 'christmas-card.png', { type: 'image/png' });
      const shareText = `${state.greeting} — ${state.recipientName} ${state.wishMessage}`;

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: state.greeting || 'Christmas Card',
          text: shareText,
          files: [file],
        });
        setFeedback({ type: 'success', message: 'Card shared.' });
      } else if (navigator.share) {
        await navigator.share({
          title: state.greeting || 'Christmas Card',
          text: shareText,
          url: shareUrl,
        });
        setFeedback({ type: 'success', message: 'Card link shared.' });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setFeedback({ type: 'success', message: 'Share link copied to your clipboard.' });
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setFeedback({ type: 'error', message: 'Sharing was canceled or unavailable.' });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setFeedback({ type: 'success', message: 'Interactive webpage card link copied.' });
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setFeedback({ type: 'error', message: 'Unable to copy link automatically.' });
    }
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `${state.greeting || 'Merry Christmas'} — A Holiday Card for You`
  )}&body=${encodeURIComponent(
    `${state.recipientName}\n\n${state.wishMessage}\n\n${state.senderName}\n\nOpen your interactive Christmas card:\n${shareUrl}`
  )}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${state.greeting} ${state.recipientName} Open your Christmas card here: ${shareUrl}`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-xl border border-[#E5E5E1] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECECE8]">
          <div>
            <h2 id="share-modal-title" className="text-2xl font-semibold text-[#171715]">
              Download & Share Your Card
            </h2>
            <p className="text-xs text-[#6A6A64] mt-0.5">
              Print-ready {state.orientation === 'portrait' ? '1200 × 1500px' : '1500 × 1125px'} image or interactive webpage envelope
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5B5B56] hover:text-[#171715] hover:bg-[#F2F2EE] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] overflow-y-auto studio-scroll">
          {/* Left: High-DPI rendered proof */}
          <div className="p-6 bg-[#F4F4F0] border-b md:border-b-0 md:border-r border-[#ECECE8] flex flex-col items-center justify-center">
            {isRendering ? (
              <div className="w-full aspect-[4/5] rounded bg-[#E9E9E4] animate-pulse flex items-center justify-center text-xs text-[#6A6A64]">
                Preparing print proof...
              </div>
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt="Final rendered Christmas card proof"
                className="w-full max-h-[340px] object-contain rounded-[3px] shadow-[0_14px_30px_rgba(0,0,0,0.2)]"
              />
            ) : (
              <div className="w-full aspect-[4/5] rounded bg-[#E9E9E4] flex items-center justify-center text-xs text-[#6A6A64]">
                Proof ready on export
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPreview();
              }}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#183A2C] hover:underline whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Envelope Experience
            </button>
          </div>

          {/* Right: Actions */}
          <div className="p-6 space-y-6">
            {/* Download & Image Actions */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#171715]">Instant Image Export</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleDownload('png')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#183A2C] hover:bg-[#122D22] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  {busyAction === 'png' ? 'Exporting...' : 'Download PNG'}
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleDownload('jpeg')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#171715] bg-white border border-[#DCDCD6] hover:border-[#183A2C] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ImageIcon className="w-4 h-4" />
                  {busyAction === 'jpeg' ? 'Exporting...' : 'Download JPEG'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleCopyImage}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#171715] bg-[#FAF9F7] border border-[#E5E5E1] hover:border-[#BDBDB6] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Copy className="w-4 h-4" />
                  Copy Card Image
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#171715] bg-[#FAF9F7] border border-[#E5E5E1] hover:border-[#BDBDB6] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  Share Directly
                </button>
              </div>
            </div>

            {/* Interactive Webpage Card Link */}
            <div className="pt-5 border-t border-[#ECECE8] space-y-3">
              <div className="flex items-baseline justify-between">
                <h3 className="text-sm font-semibold text-[#171715]">Interactive Webpage Card Link</h3>
                <span className="text-xs text-[#6A6A64]">Opens with wax-sealed envelope</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Shareable interactive card URL"
                  onFocus={(e) => e.target.select()}
                  className="flex-1 min-w-0 px-3 py-2 text-xs text-[#4A4A46] bg-[#F7F7F5] border border-[#E2E2DC] rounded-lg focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#183A2C] hover:bg-[#122D22] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy Link'}
                </button>
              </div>

              {hasCustomUploadedPhoto && (
                <p className="text-[11.5px] text-[#6A6A64] leading-relaxed">
                  Note: Your uploaded local photo is embedded in the Downloaded or Copied PNG image above. The webpage link preserves your template, theme, holiday wishes, and stickers.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#353531] bg-white border border-[#DCDCD6] hover:border-[#183A2C] rounded-md transition-colors whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Send via Email
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#353531] bg-white border border-[#DCDCD6] hover:border-[#183A2C] rounded-md transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Explicit Accessible Status Message */}
            {feedback && (
              <div
                role="status"
                className={`px-3.5 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#EDF5F0] text-[#183A2C] border border-[#C6DFCF]'
                    : 'bg-[#FDF1F1] text-[#8E2828] border border-[#EFCACA]'
                }`}
              >
                {feedback.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
