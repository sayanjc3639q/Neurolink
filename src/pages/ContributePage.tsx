import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ContributePage() {
  const { isOwner } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Distributed Systems');
  const [abstract, setAbstract] = useState('');
  const [draftLink, setDraftLink] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !abstract.trim() || !name.trim() || !email.trim()) return;
    const refCode = `NL-SUB-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refCode);
    setTitle('');
    setAbstract('');
    setDraftLink('');
  };

  return (
    <div className="space-y-5 font-sans text-xs">
      <div className="border-b border-rule pb-3">
        <h1 className="font-serif font-bold text-2xl text-ink">
          Contribute a Note, Seminar, or Monograph
        </h1>
        <p className="text-pencil text-[12px] mt-0.5">
          Guidelines for guest researchers, students, and systems engineers submitting to the Neurolink! Directory.
        </p>
      </div>

      {/* Submission Guidelines Box */}
      <div className="border border-[#99B3D6] bg-[#F5F8FD] dark:bg-margin p-3 space-y-2">
        <h2 className="font-bold text-[#003399] dark:text-biro text-[12px] uppercase">
          Editorial Standards &amp; Direct Publishing
        </h2>
        <ul className="list-disc pl-5 space-y-1 text-[12px] text-ink">
          <li>All monographs should define key invariants, include concrete worked examples, and cite primary RFCs or papers.</li>
          <li>Authorized writers and owners can publish directly using the{' '}
            <Link to={isOwner ? '/new' : '/login'} className="underline font-bold text-biro hover:text-[#CC0000]">
              {isOwner ? 'Markdown / Rich-Text Editor (/new)' : 'Author Login (/login)'}
            </Link>.
          </li>
          <li>Guest researchers may submit proposals or errata below for editorial review.</li>
        </ul>
      </div>

      {submittedRef && (
        <div className="p-3 bg-[#FFFFEE] border-2 border-[#CC9900] text-[#111111] space-y-1">
          <div className="font-bold text-[#008000]">
            Submission Received — Reference ID: {submittedRef}
          </div>
          <p className="text-[11px]">
            Thank you for contributing to Neurolink! Our editorial board has queued your proposal for indexing.
          </p>
        </div>
      )}

      {/* Proposal Form */}
      <form onSubmit={handleSubmit} className="border border-[#99B3D6] bg-paper p-4 space-y-3">
        <div className="bg-[#DCE4F5] dark:bg-margin -mx-4 -mt-4 px-4 py-1.5 border-b border-[#99B3D6] font-bold text-[#003399] dark:text-ink uppercase text-[11px]">
          Submit Proposal / Monograph
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block font-bold text-[11px] text-ink mb-1">Contributor Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. A. Patel"
              className="w-full p-1.5 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
            />
          </div>
          <div>
            <label className="block font-bold text-[11px] text-ink mb-1">Contact Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="researcher@university.edu"
              className="w-full p-1.5 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-[11px] text-ink mb-1">Proposed Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deterministic Simulation in Distributed Storage"
              className="w-full p-1.5 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
            />
          </div>
          <div>
            <label className="block font-bold text-[11px] text-ink mb-1">Directory Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-1.5 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
            >
              <option>Distributed Systems</option>
              <option>Algorithms &amp; Data Structures</option>
              <option>Operating Systems &amp; Kernels</option>
              <option>Networking &amp; Protocols</option>
              <option>Storage &amp; Databases</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold text-[11px] text-ink mb-1">Abstract / Summary *</label>
          <textarea
            required
            rows={4}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            placeholder="Summarize the key technical problem, invariants, and takeaways..."
            className="w-full p-2 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
          />
        </div>

        <div>
          <label className="block font-bold text-[11px] text-ink mb-1">
            Markdown Draft / Reference URL (Optional)
          </label>
          <input
            type="text"
            value={draftLink}
            onChange={(e) => setDraftLink(e.target.value)}
            placeholder="https://... or paste snippet reference"
            className="w-full p-1.5 border border-[#99B3D6] bg-paper text-ink text-xs focus:outline-none focus:border-biro"
          />
        </div>

        <div className="pt-1 flex items-center justify-between">
          <span className="text-[11px] text-pencil">* Required fields</span>
          <button
            type="submit"
            className="px-4 py-1.5 bg-[#003399] text-white font-bold text-xs hover:opacity-90"
          >
            Submit Proposal
          </button>
        </div>
      </form>
    </div>
  );
}
