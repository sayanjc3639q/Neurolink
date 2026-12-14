import { useState, useEffect } from 'react';
import { Copy, Check, Sparkles, Sliders } from 'lucide-react';
import { TopicType } from '../../lib/types';

interface PromptLibraryPanelProps {
  currentTitle?: string;
  topicType?: TopicType;
  onTopicTypeChange?: (type: TopicType) => void;
  onApplyPromptToAi?: (promptText: string) => void;
}

export function PromptLibraryPanel({
  currentTitle = '',
  topicType = 'note',
  onTopicTypeChange,
  onApplyPromptToAi,
}: PromptLibraryPanelProps) {
  const [selectedType, setSelectedType] = useState<TopicType>(topicType || 'note');
  const [promptScope, setPromptScope] = useState<'main' | 'sub'>('main');
  const [customTopic, setCustomTopic] = useState<string>(currentTitle || '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (topicType) {
      setSelectedType(topicType);
    }
  }, [topicType]);

  const handleSelectType = (type: TopicType) => {
    setSelectedType(type);
    onTopicTypeChange?.(type);
  };

  const topicName = (customTopic.trim() || currentTitle.trim() || '[INSERT YOUR TOPIC HERE]');

  // Type-specific intent & mental model guidance
  const typeGuidanceMap: Record<TopicType, string> = {
    note: 'Deep textbook explanation of a single concept, data structure, protocol, or theoretical algorithm—balancing a clear high-level overview with deep internal mechanics and related concepts.',
    comparison: 'Rigorous side-by-side evaluation of two or more competing technologies or architectural approaches with clear trade-off matrices, benchmarks/complexity, and decision boundaries.',
    review: 'Comprehensive real-world technical assessment of a framework, toolchain, or technology stack—covering ergonomics, production readiness, ecosystem maturity, and hidden gotchas.',
    blog: 'Narrative-driven, opinionated engineering essay breaking down an architectural paradigm, real-world migration, or hard-won system lesson with clear mental models.',
    challenge: 'Real-world production engineering design challenge—covering operational scale, latency SLAs, component topology, failure domains, mitigations, and post-mortem trade-offs.',
  };

  const generatedPrompt = promptScope === 'main'
    ? `You are an expert technical writer and computer science educator. Output an ENTIRE, ready-to-import Markdown (.md) file for a Wikipedia-style technical wiki called “Neurolink”.

SCOPE LEVEL: MAIN TOPIC (EXHAUSTIVE & MACRO-SYSTEM OVERVIEW)
Target: Comprehensive high-level subject (e.g. Git, Relational Databases, TCP/IP, Distributed Consensus).
CORE MISSION: ABSOLUTE EXHAUSTIVE COMPLETENESS & BREADTH.
A reader finishing this article MUST NOT need any other reference or website to understand this subject. It must cover foundational architecture, mental models, macro topology, edge cases, and critically, SURFACING NEW AND OVERLOOKED TOPICS that normal articles routinely miss (e.g. historical dead ends, subtle hardware/cache interactions, obscure failure modes, modern RFC evolutions, and cutting-edge adjacent techniques).

TOPIC TO WRITE: ${topicName}
CONTENT TYPE: ${selectedType.toUpperCase()} (${typeGuidanceMap[selectedType] || typeGuidanceMap.note})

Audience: an intermediate developer building an enduring mental model. Define every term before using it, but do not re-explain basics already covered by a linked prerequisite.

==== PART A: STRICT FORMAT SPECIFICATION (do not deviate) ====
1. TITLE: a clear, concise name.
2. SUMMARY (max 280 characters): 1-2 sentences of high-density overview stating what it is and why it matters. Count the characters; never exceed 280.
3. TAGS: 2 to 5 lowercase comma-separated tags (e.g. data-structures, algorithms, memory).
4. BODY CONTENT (Markdown formatted for rich-text paste):
   - Use H2 (## Section Name) for major sections; these generate the table of contents. Use H3 (### Sub-concept) for deeper breakdowns.
   - INTERLINKING: link related concepts, prerequisites, alternatives and related technologies with [[Topic Title]] syntax (e.g. "implemented using [[Binary Search]]", "measured in [[Big-O Notation]]"). Use canonical Wikipedia-style titles. Aim for 20+ distinct links, one link per term per section. No links inside code blocks or headings.
   - MERMAID DIAGRAM: include at least one informative diagram in a \`\`\`mermaid code block (architecture, sequence, flowchart, state, or memory layout). Valid Mermaid syntax only, each with a one-line lead-in sentence. Add more if different aspects need different diagram types.
   - RELEVANT IMAGES: include 1 to 2 relevant, verified public image URLs using standard Markdown syntax \`![Descriptive Alt Text](https://...)\` (e.g. Wikimedia Commons diagrams, official architecture illustrations) so they render directly as images inside the article. Only use real, directly fetchable image URLs.
   - COMPARISON TABLE: include at least one Markdown table comparing complexities, trade-offs, operations, or alternatives. Add a second table if there is another meaningful axis.
   - CODE SNIPPET: provide a clean, annotated, correct, runnable, minimal example in a fenced code block with the language specified (e.g. \`\`\`python or \`\`\`typescript). Comments explain why, not only what. Show example output where useful.
   - HIGHLIGHTS: bold key definitions and use <mark>important takeaway</mark> for crucial invariants, rules or properties.
   - TONE: Studious, calm, textbook-manual style without marketing buzzwords, emojis, or exclamation marks.

==== PART B: THINK BEFORE GENERATING (ADAPTIVE STRUCTURAL THINKING) ====
CRITICAL INSTRUCTION TO PREVENT FORMULAIC / IDENTICAL SECTIONS:
Do NOT blindly copy a generic list of H2 headings like "Overview, History, Advantages, Drawbacks".
Before writing a single word of the article, THINK FIRST:
1. Which specific sub-concepts, mechanics, and topics are GREATEST for explaining "${topicName}" so an intermediate developer builds a rock-solid mental model?
2. What are the unique domain-specific dimensions of "${topicName}"?
3. What specific H2 headings naturally emerge from THIS problem space?
   - If it's a protocol (e.g., TCP, Raft, HTTP/3): Focus on Packet Anatomy, Handshake Mechanics, State Transition Machine, Edge Failure Recovery, and Wire Overhead.
   - If it's a data structure (e.g., LSM-Tree, B-Tree, Bloom Filter): Focus on Memory Layout & Pointer Graph, Mutation Invariants, Cache-Line Locality, Compaction/Rebalancing Algorithms, and Amortized Complexity.
   - If it's a systems challenge / architecture: Focus on Operational Scale & SLA Bounds, Component Topology, Hotspot Mitigations, Network Partition Quorums, and Cost-at-Scale.
   - If it's a language concept (e.g., Rust Lifetimes, Python GIL, Go Goroutines): Focus on Compiler Checking Rules, Runtime Memory Footprint, Scheduling / Assembly Invariants, and Profiling / Escape Analysis.
4. Select 6 to 9 custom H2 headings that directly fit those chosen concepts. Generate the article around those high-impact topics, and merge or omit anything that does not add deep technical value.
5. UNCOVER WHAT NORMAL ARTICLES MISS: Dedicate sections or explicit sub-sections to non-obvious nuances, such as:
   - What happens at the hardware/OS boundary (kernel bypass, CPU branch prediction, memory alignment, syscall costs).
   - Historical predecessors that failed and WHY they were abandoned.
   - Obscure edge cases, silent corruption risks, or security attack surfaces.

==== PART C: QUALITY RULES ====
- Accuracy over volume: never fabricate facts, dates, names, benchmarks, version numbers or references. If unsure, state the uncertainty plainly or omit the claim.
- Keep terminology consistent; the table, diagram, code and prose must agree with each other.
- Every paragraph must add information. No repetition, padding or vague praise.
- Prefer short paragraphs and tight sentences; use bullets only for genuinely list-like content.
- MANDATORY CLOSING SECTIONS (Order matters): Every article MUST conclude with a "## Related Topics" section placed immediately before "## Further Reading".
  * "## Related Topics" (For More Details): Tell the reader which topics they can refer to for more details. Provide a rich bulleted list of 6 to 10 adjacent concepts, sister technologies, prerequisites, and non-obvious related ideas that ordinary articles miss, each formatted as a [[Topic Title]] wiki-link with a brief one-line explanation of what deeper detail they will find there.
  * "## Further Reading": Lists seminal papers, books, specifications (RFC/W3C/IEEE), and authoritative documentation. When referencing a paper or specification, include its title in quotes and author (e.g. Vaswani et al., "Attention Is All You Need" (2017) or Fielding, "RFC 7230: HTTP/1.1"). You may also include a direct URL if known (e.g. to arXiv, RFC Editor, or official docs).
- No emojis and no exclamation marks anywhere.

==== PART D: OUTPUT FORMAT (SINGLE COPYABLE MARKDOWN BLOCK) ====
Output the ENTIRE response inside ONE single copyable \`\`\`markdown code block (so it can be copied with one click), using this exact structure inside, and nothing before or after the block:

\`\`\`markdown
TITLE:
<title>

SUMMARY:
<summary, max 280 characters>

TAGS:
<tag1, tag2, ...>

BODY:
<full Markdown body>
\`\`\`

Before answering, silently verify: summary is 280 characters or fewer; 2-5 lowercase tags; valid H2/H3 structure tailored uniquely to this topic; 20+ wiki-links; at least one valid mermaid diagram, one table and one annotated code block; bold definitions and <mark> takeaways present; non-obvious/frequently missed concepts included; "## Related Topics" is explicitly included immediately above "## Further Reading"; no emojis or exclamation marks; no invented facts. Do not print this check.`
    : `You are an expert technical writer and computer science educator. Write a focused, precise, textbook-quality sub-topic study note for a Wikipedia-style technical wiki called “Neurolink”.

SCOPE LEVEL: SUB-TOPIC / COMPONENT CONCEPT (FOCUSED, COMPACT & MODULAR)
Target: A specific component, internal primitive, algorithm step, or sub-entity of a broader system (e.g. "Git Blob", "TCP SYN Flood", "Raft Heartbeat", "B-Tree Node Split").
CORE MISSION: PRECISION, DEPTH WITHOUT EXCESS BLOAT.
Do NOT bloat this article with general introduction about the parent technology (the reader already knows or can click the parent wiki-link). Focus 100% on: exactly what THIS specific sub-topic is, its internal binary or logical layout, how it operates in isolation, how it interacts with sibling primitives, and common subtle edge cases. Keep it tight (3 to 5 focused H2 sections).

TOPIC TO WRITE: ${topicName}
CONTENT TYPE: ${selectedType.toUpperCase()} (FOCUSED SUB-TOPIC)

==== PART A: STRICT FORMAT SPECIFICATION (do not deviate) ====
1. TITLE: concise, specific sub-concept name.
2. SUMMARY (max 240 characters): Exact 1-2 sentence definition explaining what this primitive does and its role inside the parent architecture.
3. TAGS: 2 to 4 specific lowercase tags (e.g. git, internals, storage).
4. BODY CONTENT (Markdown formatted for rich-text paste):
   - Use H2 (## Section Name) for 3 to 5 precise sections:
     * Overview & Mental Model (formal definition + role within parent system).
     * Internal Structure & Representation (concrete byte format, header flags, data schema, or state machine).
     * Lifecycle & Operations (how it is created, mutated, inspected, or garbage-collected).
     * Nuances, Invariants & Edge Cases (performance quirks, corruption risks, and non-obvious behaviors).
     * ## Related Topics (mandatory: 4-6 sister components, parent system, and related primitives with [[Topic Title]] wiki-links).
     * ## Further Reading (RFC/specification section or source file reference).
   - INTERLINKING: link to the parent system (e.g. [[Git]]) and sibling sub-topics (e.g. [[Git Tree]], [[Git Commit]]) with [[Topic Title]] syntax. Aim for 8-12 accurate wiki-links.
   - MERMAID DIAGRAM: include one focused diagram (memory layout, state transition, or relationship with parent/sibling nodes).
   - RELEVANT IMAGES: if helpful, include a verified public image URL using \`![Descriptive Alt Text](https://...)\` so it renders directly as an image.
   - CODE SNIPPET / INSPECTION EXAMPLE: runnable code or low-level inspection command (e.g. git cat-file -p, hexdump, struct definition).
   - HIGHLIGHTS: use <mark>invariant rule</mark> for crucial guarantees.
   - TONE: Crisp, precise technical reference. Zero fluff.

==== PART B: OUTPUT FORMAT (SINGLE COPYABLE MARKDOWN BLOCK) ====
Output the ENTIRE response inside ONE single copyable \`\`\`markdown code block (so it can be copied with one click), using this exact structure inside, and nothing before or after the block:

\`\`\`markdown
TITLE:
<title>

SUMMARY:
<summary, max 240 characters>

TAGS:
<tag1, tag2, ...>

BODY:
<full Markdown body>
\`\`\`

Before answering, silently verify: summary under 240 chars; 3-5 focused H2 headings; parent and sister concepts wiki-linked; 1 focused mermaid diagram; 1 concrete code or inspection block; "## Related Topics" present; zero introductory fluff or repetition of parent basics. Do not print this check.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy prompt:', err);
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="border-b border-rule pb-2">
        <div className="flex items-center space-x-1.5 font-serif font-bold text-sm text-ink">
          <Sparkles className="w-4 h-4 text-biro" />
          <span>Neurolink Prompt Library</span>
        </div>
        <p className="text-[11px] text-pencil mt-1 leading-normal">
          Generate an exhaustive, textbook-calibrated prompt with adaptive headings for any LLM (ChatGPT, Claude, Gemini, DeepSeek).
        </p>
      </div>

      {/* Topic Scope Selector: Main Topic vs Sub-Topic */}
      <div>
        <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1.5">
          Topic Depth Scope
        </label>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-margin border border-rule rounded-xs">
          <label
            className={`flex items-start space-x-2 p-1.5 rounded-xs cursor-pointer transition-colors ${
              promptScope === 'main'
                ? 'bg-paper text-ink shadow-2xs font-medium'
                : 'text-pencil hover:text-ink'
            }`}
          >
            <input
              type="radio"
              name="promptScope"
              value="main"
              checked={promptScope === 'main'}
              onChange={() => setPromptScope('main')}
              className="mt-0.5 accent-ink cursor-pointer"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-semibold text-ink">Main Topic</span>
              <span className="text-[10px] text-pencil">Exhaustive macro guide (e.g. Git, TCP)</span>
            </div>
          </label>

          <label
            className={`flex items-start space-x-2 p-1.5 rounded-xs cursor-pointer transition-colors ${
              promptScope === 'sub'
                ? 'bg-paper text-ink shadow-2xs font-medium'
                : 'text-pencil hover:text-ink'
            }`}
          >
            <input
              type="radio"
              name="promptScope"
              value="sub"
              checked={promptScope === 'sub'}
              onChange={() => setPromptScope('sub')}
              className="mt-0.5 accent-ink cursor-pointer"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-semibold text-ink">Sub-Topic</span>
              <span className="text-[10px] text-pencil">Compact primitive (e.g. Blob, SYN flag)</span>
            </div>
          </label>
        </div>
      </div>

      {/* Topic Input */}
      <div>
        <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1">
          Target Topic
        </label>
        <input
          type="text"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          placeholder={currentTitle || 'e.g. Raft Consensus, LSM-Trees, Zero-Copy I/O'}
          className="w-full text-xs p-2 bg-paper border border-rule text-ink focus:outline-none focus:border-ink rounded-xs font-sans"
        />
      </div>

      {/* Content Type Selector */}
      <div>
        <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1">
          Content Type
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['note', 'comparison', 'review', 'blog', 'challenge'] as TopicType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleSelectType(type)}
              className={`p-1.5 text-left border rounded-xs transition-colors ${
                selectedType === type
                  ? 'bg-ink text-paper border-ink font-semibold'
                  : 'bg-paper text-pencil border-rule hover:border-ink hover:text-ink'
              }`}
            >
              <div className="capitalize font-medium">
                {type === 'challenge'
                  ? 'Design Challenge'
                  : type === 'note'
                  ? 'Study Note'
                  : type}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview Box (above action buttons) */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[11px] text-pencil">
          <span className="flex items-center gap-1 font-mono uppercase">
            <Sliders className="w-3 h-3" />
            <span>Prompt Structure</span>
          </span>
          <span className="font-mono">~{generatedPrompt.length} chars</span>
        </div>
        <div className="max-h-[140px] overflow-y-auto p-2.5 bg-margin/50 border border-rule font-mono text-[10px] text-pencil leading-relaxed whitespace-pre-wrap select-all rounded-xs">
          {generatedPrompt}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-1 space-y-2">
        <button
          type="button"
          onClick={handleCopy}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-paper border border-rule hover:border-biro text-ink font-medium rounded-xs transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-biro" />
              <span>Prompt Copied to Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-pencil" />
              <span>Copy Complete Prompt</span>
            </>
          )}
        </button>

        {onApplyPromptToAi && (
          <button
            type="button"
            onClick={() => onApplyPromptToAi(customTopic || currentTitle)}
            className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 bg-biro text-white font-semibold hover:opacity-90 rounded-xs transition-opacity shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate directly with DeepSeek</span>
          </button>
        )}
      </div>
    </div>
  );
}
