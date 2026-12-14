import { useState } from 'react';

export default function DonatePage() {
  const [copiedRef, setCopiedRef] = useState(false);
  const sponsorRef = 'neurolink-archive@upi | Sponsor ID: NL-PATRON-1999';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sponsorRef);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {}
  };

  return (
    <div className="space-y-5 font-sans text-xs">
      <div className="border-b border-rule pb-3">
        <h1 className="font-serif font-bold text-2xl text-ink">
          Support Neurolink! — Keep the Archive Ad-Free &amp; Openly Indexed
        </h1>
        <p className="text-pencil text-[12px] mt-0.5">
          Independent technical knowledge base &amp; colloquium directory sustained by readers and research labs.
        </p>
      </div>

      {/* Patronage Tiers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            tier: 'Student Supporter',
            amount: '$5 / month',
            desc: 'Helps cover static CDN bandwidth and full-text search indexing.',
            badge: 'bg-[#E6ECF8]',
          },
          {
            tier: 'Lab Patron',
            amount: '$25 / month',
            desc: 'Supports archival PDF hosting, seminar transcriptions, and colloquium mirrors.',
            badge: 'bg-[#FFF2CC]',
          },
          {
            tier: 'Archival Benefactor',
            amount: '$100 / year',
            desc: 'Recognized on the Wall of Patrons and funds annual symposium proceedings.',
            badge: 'bg-[#DCE4F5]',
          },
        ].map((t) => (
          <div key={t.tier} className="border border-[#99B3D6] bg-paper flex flex-col justify-between">
            <div className={`${t.badge} border-b border-[#99B3D6] px-3 py-1.5 font-bold text-[#003399]`}>
              {t.tier}
            </div>
            <div className="p-3 space-y-2">
              <div className="font-mono font-bold text-base text-[#CC0000]">{t.amount}</div>
              <p className="text-[11px] text-ink leading-relaxed">{t.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Copyable Sponsor Reference */}
      <div className="border border-[#99B3D6] bg-[#FFFFEE] p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-bold text-[#111111] text-[12px]">Direct Patronage Reference</div>
          <div className="font-mono text-[11px] text-[#003399] mt-0.5">{sponsorRef}</div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1 bg-[#E4E4E4] text-[#111111] font-bold text-[11px] border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080]"
        >
          {copiedRef ? 'Copied!' : 'Copy Reference'}
        </button>
      </div>

      {/* Hosting Breakdown Table */}
      <div className="border border-[#99B3D6]">
        <div className="bg-[#DCE4F5] px-3 py-1.5 border-b border-[#99B3D6] font-bold text-[#003399] uppercase text-[11px]">
          Annual Archive Infrastructure Breakdown
        </div>
        <table className="w-full border-collapse text-[12px]">
          <tbody className="divide-y divide-[#99B3D6]">
            <tr>
              <td className="p-2 font-bold text-ink">Primary Document Store &amp; Backups</td>
              <td className="p-2 text-pencil">Firestore + daily cold-storage snapshots</td>
              <td className="p-2 font-mono text-right text-ink">45%</td>
            </tr>
            <tr className="bg-[#F5F8FD]">
              <td className="p-2 font-bold text-ink">Colloquium Slides &amp; Static CDN</td>
              <td className="p-2 text-pencil">Global edge caching for diagrams &amp; monographs</td>
              <td className="p-2 font-mono text-right text-ink">35%</td>
            </tr>
            <tr>
              <td className="p-2 font-bold text-ink">Domain &amp; Indexing Workers</td>
              <td className="p-2 text-pencil">DNS, TLS certificates, and search index builds</td>
              <td className="p-2 font-mono text-right text-ink">20%</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Wall of Patrons */}
      <div className="border border-[#99B3D6] bg-paper p-3">
        <div className="font-bold text-[#003399] uppercase text-[11px] mb-2">
          Wall of Patrons
        </div>
        <p className="text-[11px] text-ink leading-relaxed">
          Systems &amp; Storage Lab • Kernel Architecture Group • Prof. H. Krishnan • Dr. M. Alverez • K. Takahashi • R. Lindqvist • Distributed Protocols Collective
        </p>
      </div>
    </div>
  );
}
