import { useState } from 'react';
import { SEMINARS_ARCHIVE, SeminarItem } from '../data/portalArchiveData';

type TrackFilter = 'All' | 'Distributed Systems' | 'Storage & DB' | 'Systems & Unix';

export default function SeminarsPage() {
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>('All');
  const [activeModal, setActiveModal] = useState<{ type: 'abstract' | 'slides'; item: SeminarItem } | null>(null);

  const tracks: TrackFilter[] = ['All', 'Distributed Systems', 'Storage & DB', 'Systems & Unix'];
  const filtered =
    selectedTrack === 'All'
      ? SEMINARS_ARCHIVE
      : SEMINARS_ARCHIVE.filter((s) => s.track === selectedTrack);

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* Page Header */}
      <div className="border-b border-rule pb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-serif font-bold text-2xl text-ink">
            Seminars &amp; Colloquia Archive
          </h1>
          <p className="text-pencil text-[12px] mt-0.5">
            Recorded systems engineering lectures, colloquium proceedings, and technical slide decks (1999–2026).
          </p>
        </div>
        <span className="bg-[#FFFFCC] border border-[#CC9900] text-[#CC0000] font-bold text-[10px] px-2 py-0.5 uppercase">
          {filtered.length} Proceedings Indexed
        </span>
      </div>

      {/* Track Filter Bevel Buttons */}
      <div className="flex flex-wrap items-center gap-2 bg-[#E6ECF8] dark:bg-margin border border-rule p-2">
        <span className="font-bold text-[#003399] dark:text-biro text-[11px] uppercase mr-1">
          Filter Track:
        </span>
        {tracks.map((track) => (
          <button
            key={track}
            type="button"
            onClick={() => setSelectedTrack(track)}
            className={`px-2.5 py-1 text-[11px] border ${
              selectedTrack === track
                ? 'bg-[#003399] text-white border-[#0000CC] font-bold'
                : 'bg-[#E4E4E4] text-[#111111] border-[#99B3D6] hover:bg-paper'
            }`}
          >
            {track}
          </button>
        ))}
      </div>

      {/* Seminars List */}
      <div className="space-y-3">
        {filtered.map((sem) => (
          <div key={sem.id} className="border border-[#99B3D6] bg-paper p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1 flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#FFF2CC] border border-[#CC9900] text-[#111111] font-mono text-[10px] font-bold px-1.5 py-0.5">
                    {sem.date}
                  </span>
                  <span className="text-[10px] font-mono text-pencil border border-rule bg-margin px-1.5 py-0.5">
                    {sem.track}
                  </span>
                  <span className="text-[10px] font-mono text-pencil">{sem.id}</span>
                </div>

                <h2 className="text-[14px] font-bold text-biro underline cursor-pointer hover:text-[#CC0000]" onClick={() => setActiveModal({ type: 'abstract', item: sem })}>
                  {sem.title}
                </h2>

                <div className="text-[11px] text-ink">
                  <span className="font-semibold">{sem.speaker}</span> —{' '}
                  <span className="text-pencil">{sem.affiliation}</span> •{' '}
                  <span className="italic text-pencil">{sem.venue}</span>
                </div>

                <p className="text-[12px] text-ink leading-relaxed pt-1">
                  {sem.abstract}
                </p>
              </div>

              <div className="flex flex-col space-y-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: 'abstract', item: sem })}
                  className="px-2.5 py-1 bg-[#E4E4E4] text-[#111111] text-[11px] font-bold border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080] hover:bg-[#ECECEC]"
                >
                  [View Abstract &amp; Notes]
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: 'slides', item: sem })}
                  className="px-2.5 py-1 bg-[#E6ECF8] text-[#0000CC] text-[11px] underline border border-[#99B3D6] hover:text-[#CC0000]"
                >
                  [Download Slides]
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Classic Modal for Abstract / Slides */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg bg-[#F5F8FD] border-2 border-[#003399]">
            <div
              className="flex items-center justify-between px-2.5 py-1 text-white text-[12px] font-bold"
              style={{ background: 'linear-gradient(90deg, #003399, #3366CC)' }}
            >
              <span>
                {activeModal.type === 'abstract' ? 'SEMINAR ABSTRACT & NOTES' : 'SLIDE DECK ARCHIVE'} — {activeModal.item.id}
              </span>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-1.5 bg-[#E4E4E4] text-[#111111] border border-[#808080]"
              >
                X
              </button>
            </div>
            <div className="p-4 space-y-2.5 text-[12px] text-[#111111] bg-paper">
              <h3 className="font-bold text-[14px] text-[#003399]">{activeModal.item.title}</h3>
              <p className="text-[11px] text-pencil">
                <strong>Speaker:</strong> {activeModal.item.speaker} ({activeModal.item.affiliation}) •{' '}
                <strong>Date:</strong> {activeModal.item.date}
              </p>
              <div className="p-2.5 bg-[#FFFFEE] border border-[#CC9900] leading-relaxed">
                {activeModal.type === 'abstract'
                  ? activeModal.item.abstract
                  : activeModal.item.slidesSummary}
              </div>
              <div className="text-right pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-1 bg-[#E4E4E4] text-[#111111] font-bold border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
