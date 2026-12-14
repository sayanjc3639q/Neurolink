import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecentChanges } from '../lib/topicsApi';
import { getAllIndexedTopics } from '../lib/searchIndex';
import { Topic } from '../lib/types';
import {
  PORTAL_CATEGORIES,
  SEMINARS_ARCHIVE,
  RESEARCH_PAPERS,
} from '../data/portalArchiveData';

interface HomeProps {
  onOpenSearch: () => void;
  setRightMargin?: (node: React.ReactNode) => void;
}

export default function Home({ onOpenSearch, setRightMargin }: HomeProps) {
  const [recentTopics, setRecentTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState<number>(0);

  useEffect(() => {
    const allIndexed = getAllIndexedTopics();
    setTotalCount(allIndexed.length);

    getRecentChanges(8)
      .then((data) => setRecentTopics(data))
      .catch((err) => console.warn('Could not load recent topics', err))
      .finally(() => setLoading(false));
  }, []);

  // Mount Right Column Portal Sidebar Widgets
  useEffect(() => {
    if (!setRightMargin) return;
    setRightMargin(
      <div className="space-y-4 font-sans text-xs">
        {/* Widget 1: UPCOMING & ARCHIVED SEMINARS */}
        <div className="border border-[#99B3D6] bg-paper">
          <div className="bg-[#FFF2CC] dark:bg-margin text-[#111111] dark:text-ink font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 border-b border-[#99B3D6]">
            Upcoming &amp; Archived Seminars
          </div>
          <div className="p-2 space-y-2.5">
            {SEMINARS_ARCHIVE.slice(0, 4).map((sem) => (
              <div key={sem.id} className="border-b border-rule/60 pb-2 last:border-b-0 last:pb-0">
                <div className="text-[10px] font-mono text-[#CC0000] font-bold">{sem.date}</div>
                <Link
                  to="/seminars"
                  className="text-[11px] font-bold underline text-biro hover:text-[#CC0000] block leading-snug"
                >
                  {sem.title}
                </Link>
                <div className="text-[10px] text-pencil mt-0.5">
                  {sem.speaker} • {sem.venue}
                </div>
                <div className="flex items-center space-x-2 mt-1 text-[10px]">
                  <Link to="/seminars" className="underline text-biro hover:text-[#CC0000]">
                    [Slides]
                  </Link>
                  <Link to="/seminars" className="underline text-biro hover:text-[#CC0000]">
                    [Abstract]
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Widget 2: FEATURED RESEARCH PAPERS */}
        <div className="border border-[#99B3D6] bg-paper">
          <div className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 border-b border-[#99B3D6]">
            Featured Research Papers
          </div>
          <div className="p-2 space-y-2">
            {RESEARCH_PAPERS.slice(0, 4).map((paper) => (
              <div key={paper.id} className="border-b border-rule/60 pb-1.5 last:border-b-0 last:pb-0">
                <div className="text-[10px] font-mono text-pencil">{paper.id} ({paper.year})</div>
                <Link
                  to="/papers"
                  className="text-[11px] underline text-biro hover:text-[#CC0000] block leading-snug font-semibold"
                >
                  {paper.title}
                </Link>
                <div className="flex items-center space-x-2 mt-0.5 text-[10px]">
                  <Link to="/papers" className="underline text-[#CC0000]">[PDF]</Link>
                  <Link to="/papers" className="underline text-biro">[BibTeX]</Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Widget 3: SUPPORT NEUROLINK! */}
        <div className="border border-[#99B3D6] bg-paper">
          <div className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 border-b border-[#99B3D6]">
            Support Neurolink!
          </div>
          <div className="p-2.5 space-y-2 text-[11px]">
            <p className="text-ink leading-snug">
              Keep this academic &amp; systems engineering archive ad-free and openly indexed.
            </p>
            <Link
              to="/donate"
              className="block text-center py-1 px-2 bg-[#E4E4E4] text-[#111111] font-bold border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080] hover:bg-[#ECECEC]"
            >
              Donate / Sponsor Archive
            </Link>
            <div className="text-center font-mono text-[10px] text-pencil pt-1 border-t border-rule">
              30+ Monographs Indexed &bull; Est. 1999
            </div>
          </div>
        </div>
      </div>
    );

    return () => setRightMargin(null);
  }, [setRightMargin]);

  return (
    <div className="space-y-5 font-sans text-xs">
      {/* Portal Welcome & Quick Search Bar */}
      <div className="border-b border-rule pb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif font-bold text-2xl text-ink">
            Neurolink! Systems &amp; Computer Science Directory
          </h1>
          <p className="text-[12px] text-pencil mt-0.5">
            Archival technical monographs, colloquium proceedings, and living engineering study notes.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSearch}
          className="px-3 py-1 bg-[#E4E4E4] text-[#111111] font-bold text-[11px] border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080]"
        >
          Quick Search (Ctrl+K)
        </button>
      </div>

      {/* Featured Archival Banner */}
      <div className="border border-[#99B3D6] bg-[#F5F8FD] dark:bg-margin p-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="sm:col-span-1 border border-[#99B3D6] bg-[#DCE4F5] p-2 flex flex-col items-center justify-center text-center min-h-[110px]">
            <svg viewBox="0 0 160 90" className="w-full max-w-[160px] h-auto" aria-hidden="true">
              <rect x="2" y="2" width="156" height="86" fill="#EEF3FB" stroke="#336699" strokeWidth="2" />
              <rect x="14" y="14" width="132" height="14" fill="#336699" />
              <text x="80" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="Verdana" fontWeight="bold">
                SYSTEMS COLLOQUIUM 1999
              </text>
              <circle cx="38" cy="54" r="10" fill="#CC0000" />
              <circle cx="80" cy="54" r="10" fill="#003399" />
              <circle cx="122" cy="54" r="10" fill="#008000" />
              <line x1="48" y1="54" x2="70" y2="54" stroke="#111111" strokeWidth="1.5" />
              <line x1="90" y1="54" x2="112" y2="54" stroke="#111111" strokeWidth="1.5" />
            </svg>
            <span className="text-[10px] italic text-pencil mt-1.5">
              Fig 1. Distributed Systems Colloquium — Archival Session
            </span>
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <div className="text-[10px] font-bold uppercase text-[#CC0000]">
              Featured Colloquium Proceeding
            </div>
            <h2 className="font-bold text-[15px] text-ink">
              Winter Colloquium: Deterministic Simulation &amp; Consensus Protocols
            </h2>
            <p className="text-[12px] text-ink leading-relaxed">
              Explore our newly indexed lecture notes, state-machine replication diagrams, and archival technical reports from the Systems &amp; Storage Lab.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
              <Link to="/seminars" className="underline font-bold text-biro hover:text-[#CC0000]">
                Browse All Seminars &rarr;
              </Link>
              <Link to="/papers" className="underline font-bold text-biro hover:text-[#CC0000]">
                View Research Papers &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Directory Categories Grid (2-Column Classic Yahoo Directory) */}
      <div className="border border-[#99B3D6] bg-paper">
        <div className="bg-[#336699] text-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider flex items-center justify-between">
          <span>Directory Categories</span>
          <span className="font-mono text-[10px] font-normal">
            {totalCount} live notes indexed
          </span>
        </div>
        <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PORTAL_CATEGORIES.map((cat) => (
            <div key={cat.name} className="space-y-0.5">
              <Link
                to={`/tag/${cat.tag}`}
                className="font-bold text-[13px] underline text-biro hover:text-[#CC0000]"
              >
                {cat.name}
              </Link>{' '}
              <span className="font-mono text-[11px] text-pencil">({cat.count})</span>
              <p className="text-[11px] text-pencil italic leading-snug">{cat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Publications & Notes Feed */}
      <div className="border border-[#99B3D6] bg-paper">
        <div className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wider border-b border-[#99B3D6] flex items-center justify-between">
          <span>Latest Publications &amp; Study Notes</span>
          <Link to="/all" className="underline text-biro hover:text-[#CC0000] text-[10px] normal-case">
            View A–Z Index
          </Link>
        </div>

        <div className="divide-y divide-rule">
          {loading ? (
            <div className="p-3 text-pencil italic">Loading portal index...</div>
          ) : recentTopics.length === 0 ? (
            <div className="p-3 text-pencil">
              No live user notes published yet.{' '}
              <Link to="/new" className="underline text-biro hover:text-[#CC0000]">
                Create the first article
              </Link>{' '}
              or explore our{' '}
              <Link to="/papers" className="underline text-biro hover:text-[#CC0000]">
                Research Papers
              </Link>
              .
            </div>
          ) : (
            recentTopics.map((topic) => (
              <div key={topic.slug} className="p-2.5 hover:bg-[#F5F8FD] dark:hover:bg-margin/30">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    to={`/t/${topic.slug}`}
                    className="font-bold text-[13px] underline text-biro hover:text-[#CC0000]"
                  >
                    {topic.title}
                  </Link>
                  <span className="text-[10px] font-mono text-pencil shrink-0">
                    {topic.topicType || 'note'}
                  </span>
                </div>
                {topic.summary && (
                  <p className="text-[11px] text-ink mt-0.5 line-clamp-2">{topic.summary}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
