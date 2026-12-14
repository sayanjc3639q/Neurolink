import { useState } from 'react';
import { Link } from 'react-router-dom';

interface ClassicPopupNoticeProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
}

export function ClassicPopupNotice({ isOpen, onClose }: ClassicPopupNoticeProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="neurolink-notice-title"
    >
      <div
        className="w-full max-w-md bg-[#F5F8FD] border-2 border-[#003399] shadow-none"
        style={{ fontFamily: 'Verdana, Arial, Helvetica, sans-serif' }}
      >
        {/* Classic Royal-Blue Gradient Title Bar */}
        <div
          className="flex items-center justify-between px-2.5 py-1 text-white select-none"
          style={{ background: 'linear-gradient(90deg, #003399, #3366CC)' }}
        >
          <span id="neurolink-notice-title" className="text-[12px] font-bold tracking-wide">
            NEUROLINK! SYSTEM NOTICE
          </span>
          <button
            type="button"
            onClick={() => onClose(dontShowAgain)}
            className="px-1.5 py-0 bg-[#E4E4E4] text-[#111111] font-bold text-[11px] leading-tight border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-[#FFFFFF] active:border-b-[#FFFFFF]"
            aria-label="Close notice"
          >
            X
          </button>
        </div>

        {/* Interior Body */}
        <div className="p-4 text-[12px] text-[#111111] space-y-3 bg-[#FFFFEE] border-b border-[#99B3D6]">
          <div className="flex items-start space-x-2.5">
            <div className="shrink-0 w-7 h-7 bg-[#003399] text-[#FFFFCC] font-serif font-black text-base flex items-center justify-center border border-[#0000CC]">
              !
            </div>
            <div className="space-y-1.5 leading-relaxed">
              <p className="font-bold text-[#CC0000]">
                Welcome to Neurolink! Tech Directory &amp; Wiki
              </p>
              <p>
                <strong>Bulletin:</strong> Winter Colloquium 1999/2026 Proceedings &amp; 15+ Archival
                Technical Monographs are now indexed in the portal.
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>
                  Browse{' '}
                  <Link
                    to="/seminars"
                    onClick={() => onClose(dontShowAgain)}
                    className="underline text-[#0000CC] hover:text-[#CC0000]"
                  >
                    Seminars &amp; Colloquia
                  </Link>{' '}
                  for slides and lecture abstracts.
                </li>
                <li>
                  Cite{' '}
                  <Link
                    to="/papers"
                    onClick={() => onClose(dontShowAgain)}
                    className="underline text-[#0000CC] hover:text-[#CC0000]"
                  >
                    Research Papers &amp; RFCs
                  </Link>{' '}
                  with one-click BibTeX.
                </li>
                <li>
                  Submit monographs via the{' '}
                  <Link
                    to="/contribute"
                    onClick={() => onClose(dontShowAgain)}
                    className="underline text-[#0000CC] hover:text-[#CC0000]"
                  >
                    Contribute Portal
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-4 py-2.5 bg-[#E6ECF8] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <label className="inline-flex items-center space-x-1.5 cursor-pointer select-none text-[#111111]">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="accent-[#003399]"
            />
            <span>Do not show this notice again this session</span>
          </label>

          <div className="flex items-center space-x-2 ml-auto">
            <button
              type="button"
              onClick={() => onClose(dontShowAgain)}
              className="px-4 py-1 bg-[#E4E4E4] text-[#111111] font-bold border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080] hover:bg-[#ECECEC] active:border-t-[#808080] active:border-l-[#808080]"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => onClose(dontShowAgain)}
              className="px-3 py-1 bg-[#E4E4E4] text-[#111111] border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080] hover:bg-[#ECECEC]"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
