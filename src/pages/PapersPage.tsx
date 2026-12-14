import { useState } from 'react';
import { RESEARCH_PAPERS, ResearchPaper } from '../data/portalArchiveData';

export default function PapersPage() {
  const [selectedPaper, setSelectedPaper] = useState<{ mode: 'summary' | 'bibtex'; paper: ResearchPaper } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyBibtex = async (paper: ResearchPaper) => {
    try {
      await navigator.clipboard.writeText(paper.bibtex);
      setCopiedId(paper.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="border-b border-rule pb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-serif font-bold text-2xl text-ink">
            Research Papers &amp; Technical Monographs
          </h1>
          <p className="text-pencil text-[12px] mt-0.5">
            Peer-reviewed archival monographs, RFC annotations, and systems engineering working papers.
          </p>
        </div>
        <span className="bg-[#DCE4F5] border border-[#99B3D6] text-[#003399] font-bold text-[10px] px-2 py-0.5 uppercase">
          {RESEARCH_PAPERS.length} Monographs Indexed
        </span>
      </div>

      {/* Classic Academic Index Table */}
      <div className="overflow-x-auto border border-[#99B3D6]">
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink border-b border-[#99B3D6]">
              <th className="p-2 border-r border-[#99B3D6] font-bold whitespace-nowrap">Paper ID</th>
              <th className="p-2 border-r border-[#99B3D6] font-bold">Title &amp; Authors</th>
              <th className="p-2 border-r border-[#99B3D6] font-bold whitespace-nowrap">Year</th>
              <th className="p-2 border-r border-[#99B3D6] font-bold whitespace-nowrap">Status</th>
              <th className="p-2 font-bold whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#99B3D6]">
            {RESEARCH_PAPERS.map((paper, idx) => (
              <tr key={paper.id} className={idx % 2 === 0 ? 'bg-paper' : 'bg-[#F5F8FD] dark:bg-margin/30'}>
                <td className="p-2 border-r border-[#99B3D6] font-mono text-[11px] font-bold text-ink whitespace-nowrap align-top">
                  {paper.id}
                </td>
                <td className="p-2 border-r border-[#99B3D6] align-top">
                  <button
                    type="button"
                    onClick={() => setSelectedPaper({ mode: 'summary', paper })}
                    className="text-left font-bold underline text-biro hover:text-[#CC0000]"
                  >
                    {paper.title}
                  </button>
                  <div className="text-[11px] text-pencil mt-0.5">
                    {paper.authors} • <span className="font-mono">{paper.category}</span>
                  </div>
                </td>
                <td className="p-2 border-r border-[#99B3D6] font-mono text-[11px] text-ink whitespace-nowrap align-top">
                  {paper.year}
                </td>
                <td className="p-2 border-r border-[#99B3D6] whitespace-nowrap align-top">
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border font-bold ${
                      paper.status === 'Archival Monograph'
                        ? 'bg-[#FFF2CC] border-[#CC9900] text-[#111111]'
                        : 'bg-[#E6ECF8] border-[#99B3D6] text-[#003399]'
                    }`}
                  >
                    {paper.status}
                  </span>
                </td>
                <td className="p-2 whitespace-nowrap align-top">
                  <div className="flex items-center space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPaper({ mode: 'summary', paper })}
                      className="px-2 py-0.5 bg-[#E4E4E4] text-[#111111] text-[11px] border border-[#808080] hover:bg-paper"
                    >
                      [Read Summary]
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPaper({ mode: 'bibtex', paper })}
                      className="px-2 py-0.5 bg-[#E6ECF8] text-[#0000CC] text-[11px] underline border border-[#99B3D6] hover:text-[#CC0000]"
                    >
                      [Cite (BibTeX)]
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Classic Modal for Summary / BibTeX */}
      {selectedPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg bg-[#F5F8FD] border-2 border-[#003399]">
            <div
              className="flex items-center justify-between px-2.5 py-1 text-white text-[12px] font-bold"
              style={{ background: 'linear-gradient(90deg, #003399, #3366CC)' }}
            >
              <span>
                {selectedPaper.mode === 'bibtex' ? 'BIBTEX CITATION' : 'MONOGRAPH SUMMARY'} — {selectedPaper.paper.id}
              </span>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                className="px-1.5 bg-[#E4E4E4] text-[#111111] border border-[#808080]"
              >
                X
              </button>
            </div>
            <div className="p-4 space-y-3 text-[12px] text-[#111111] bg-paper">
              <h3 className="font-bold text-[13px] text-[#003399]">{selectedPaper.paper.title}</h3>
              <p className="text-[11px] text-pencil">
                {selectedPaper.paper.authors} ({selectedPaper.paper.year})
              </p>

              {selectedPaper.mode === 'summary' ? (
                <div className="p-2.5 bg-[#FFFFEE] border border-[#CC9900] leading-relaxed">
                  {selectedPaper.paper.abstract}
                </div>
              ) : (
                <div className="space-y-2">
                  <pre className="p-2.5 bg-[#F7F9FC] border border-[#99B3D6] font-mono text-[11px] overflow-x-auto">
                    {selectedPaper.paper.bibtex}
                  </pre>
                  <button
                    type="button"
                    onClick={() => handleCopyBibtex(selectedPaper.paper)}
                    className="px-3 py-1 bg-[#003399] text-white font-bold text-[11px]"
                  >
                    {copiedId === selectedPaper.paper.id ? 'Copied BibTeX!' : 'Copy BibTeX'}
                  </button>
                </div>
              )}

              <div className="text-right pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedPaper(null)}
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
