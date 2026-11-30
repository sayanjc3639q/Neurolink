import { useState } from 'react';
import { Copy, Check, Sparkles, Sliders } from 'lucide-react';
import { TopicType } from '../../lib/types';

interface PromptLibraryPanelProps {
  currentTitle?: string;
  topicType?: TopicType;
  onApplyPromptToAi?: (promptText: string) => void;
}

export function PromptLibraryPanel({
  currentTitle = '',
  topicType = 'note',
  onApplyPromptToAi,
}: PromptLibraryPanelProps) {
  const [selectedType, setSelectedType] = useState<TopicType>(topicType || 'note');
  const [customTopic, setCustomTopic] = useState<string>(currentTitle || '');
  const [copied, setCopied] = useState(false);

  const topicName = (customTopic.trim() || currentTitle.trim() || '[INSERT YOUR TOPIC HERE]');

  // Type-specific intent & mental model guidance
  const typeGuidanceMap: Record<TopicType, string> = {
    note: 'Deep textbook explanation of a single concept, data structure, protocol, or theoretical algorithm.',
    comparison: 'Rigorous side-by-side evaluation of two or more competing technologies or architectural approaches with clear trade-off boundaries.',
    review: 'Comprehensive real-world technical assessment of a framework, toolchain, or combined technology stack.',
    blog: 'Narrative-driven, opinionated engineering essay breaking down an architectural paradigm or hard-won system lesson.',
    challenge: 'Real-world production engineering challenge (high scale, latency limits, failovers, and cascading outage post-mortems).',
  };

  const generatedPrompt = `You are an expert technical writer and computer science educator. Write an exhaustive, accurate, textbook-quality study-note topic for a Wikipedia-style technical wiki called “Neurolink”.

CORE MISSION: ABSOLUTE EXHAUSTIVE COMPLETENESS & BREADTH.
A reader finishing this article MUST NOT need any other reference or website to understand this topic. It must cover what was asked, edge cases, underlying mechanics, and critically, SURFACING NEW AND OVERLOOKED TOPICS that normal articles and tutorials routinely miss (e.g. historical dead ends, subtle hardware/cache interactions, obscure failure modes, modern RFC evolutions, and cutting-edge adjacent techniques).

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
   - COMPARISON TABLE: include at least one Markdown table comparing complexities, trade-offs, operations, or alternatives. Add a second table if there is another meaningful axis.
   - CODE SNIPPET: provide a clean, annotated, correct, runnable, minimal example in a fenced code block with the language specified (e.g. \`\`\`python or \`\`\`typescript). Comments explain why, not only what. Show example output where useful.
   - HIGHLIGHTS: bold key definitions and use <mark>important takeaway</mark> for crucial invariants, rules or properties.
   - TONE: Studious, calm, textbook-manual style without marketing buzzwords, emojis, or exclamation marks.

==== PART B: ADAPTIVE STRUCTURAL THINKING (DO NOT USE A STATIC REPETITIVE TEMPLATE) ====
CRITICAL INSTRUCTION TO PREVENT FORMULAIC / IDENTICAL SECTIONS:
Do NOT blindly copy a generic list of H2 headings like "Overview, History, Advantages, Drawbacks".
Before generating, THINK FIRST:
1. What are the unique domain-specific dimensions of "${topicName}"?
2. What are the specific sub-headings that naturally emerge from THIS problem space?
   - If it's a protocol (e.g., TCP, Raft, HTTP/3): Focus on Packet Anatomy, Handshake Mechanics, State Transition Machine, Edge Failure Recovery, and Wire Overhead.
   - If it's a data structure (e.g., LSM-Tree, B-Tree, Bloom Filter): Focus on Memory Layout & Pointer Graph, Mutation Invariants, Cache-Line Locality, Compaction/Rebalancing Algorithms, and Amortized Complexity.
   - If it's a systems challenge / architecture: Focus on Operational Scale & SLA Bounds, Component Topology, Hotspot Mitigations, Network Partition Quorums, and Cost-at-Scale.
   - If it's a language concept (e.g., Rust Lifetimes, Python GIL, Go Goroutines): Focus on Compiler Checking Rules, Runtime Memory Footprint, Scheduling / Assembly Invariants, and Profiling / Escape Analysis.
3. Select 6 to 9 custom H2 headings that directly fit this topic. Merge or omit anything that does not add deep technical value.
4. UNCOVER WHAT NORMAL ARTICLES MISS: Dedicate sections or explicit sub-sections to non-obvious nuances, such as:
   - What happens at the hardware/OS boundary (kernel bypass, CPU branch prediction, memory alignment, syscall costs).
   - Historical predecessors that failed and WHY they were abandoned.
   - Obscure edge cases, silent corruption risks, or security attack surfaces.

==== PART C: QUALITY RULES ====
- Accuracy over volume: never fabricate facts, dates, names, benchmarks, version numbers or references. If unsure, state the uncertainty plainly or omit the claim.
- Keep terminology consistent; the table, diagram, code and prose must agree with each other.
- Every paragraph must add information. No repetition, padding or vague praise.
- Prefer short paragraphs and tight sentences; use bullets only for genuinely list-like content.
- MANDATORY CLOSING SECTIONS (Order matters): Every article MUST conclude with a "## Related Topics" section placed immediately before "## Further Reading".
  * "## Related Topics": A rich bulleted list of 6 to 10 adjacent concepts, sister technologies, prerequisites, and non-obvious related ideas that ordinary articles miss, each formatted as a [[Topic Title]] wiki-link with a brief one-line explanation of its conceptual bridge.
  * "## Further Reading": Lists seminal papers, books, specifications (RFC/W3C/IEEE), and authoritative documentation (titles and authors only; no invented URLs).
- No emojis and no exclamation marks anywhere.

==== PART D: OUTPUT FORMAT ====
Output exactly in this order, with these labels, and nothing before or after (no greetings, no commentary):

TITLE:
<title>

SUMMARY:
<summary, max 280 characters>

TAGS:
<tag1, tag2, ...>

BODY:
<full Markdown body>

Before answering, silently verify: summary is 280 characters or fewer; 2-5 lowercase tags; valid H2/H3 structure tailored uniquely to this topic; 20+ wiki-links; at least one valid mermaid diagram, one table and one annotated code block; bold definitions and <mark> takeaways present; non-obvious/frequently missed concepts included; "## Related Topics" is explicitly included immediately above "## Further Reading"; no emojis or exclamation marks; no invented facts. Do not print this check.`;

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
              onClick={() => setSelectedType(type)}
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

      {/* Copy Prompt Action */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleCopy}
          className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-ink text-paper font-medium rounded-xs hover:opacity-90 transition-opacity"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-marker-text" />
              <span>Prompt Copied to Clipboard!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy Complete Prompt</span>
            </>
          )}
        </button>

        {onApplyPromptToAi && (
          <button
            type="button"
            onClick={() => onApplyPromptToAi(customTopic || currentTitle)}
            className="w-full mt-2 flex items-center justify-center space-x-1.5 py-1.5 px-3 bg-marker text-marker-text font-semibold border border-rule hover:opacity-90 rounded-xs transition-opacity"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate directly with DeepSeek</span>
          </button>
        )}
      </div>

      {/* Live Preview Box */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[11px] text-pencil">
          <span className="flex items-center gap-1 font-mono uppercase">
            <Sliders className="w-3 h-3" />
            <span>Prompt Structure</span>
          </span>
          <span className="font-mono">~{generatedPrompt.length} chars</span>
        </div>
        <div className="max-h-[220px] overflow-y-auto p-2 bg-margin/50 border border-rule font-mono text-[10px] text-pencil leading-relaxed whitespace-pre-wrap select-all rounded-xs">
          {generatedPrompt}
        </div>
      </div>
    </div>
  );
}
