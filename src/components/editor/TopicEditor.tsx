import React, { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import ImageExtension from '@tiptap/extension-image';
import { common, createLowlight } from 'lowlight';

import { Toolbar } from './Toolbar';
import { WikiLinkExtension } from './WikiLinkNode';
import { WikiLinkSuggestionExtension } from './WikiLinkSuggestion';
import { SelectionLinkModal } from './SelectionLinkModal';
import { MermaidDiagram } from '../MermaidDiagram';
import { generateTopicWithDeepSeek } from '../../lib/deepseek';
import { titleToSlug, isValidSlug } from '../../lib/slug';
import { extractLinksAndMetadata } from '../../lib/extractLinks';
import { getAllIndexedTopics } from '../../lib/searchIndex';
import { Topic } from '../../lib/types';
import { wouldCreateCycle } from '../../lib/topicsApi';
import { parseFullMarkdownTopic } from '../../lib/markdownParser';

import { PromptLibraryPanel } from './PromptLibraryPanel';

const lowlight = createLowlight(common);

interface TopicEditorProps {
  initialTopic?: Topic | null;
  initialTitle?: string;
  onSave: (topicData: {
    slug: string;
    title: string;
    summary: string;
    content: string;
    contentText: string;
    headings: any[];
    outgoingLinks: string[];
    tags: string[];
    topicType?: 'note' | 'comparison' | 'review' | 'blog' | 'challenge';
    parentSlug?: string | null;
    orderIndex?: number;
    ignorePrefixSorting?: boolean;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
  onDiscard: () => void;
  isSaving: boolean;
  setRightMargin?: (content: React.ReactNode) => void;
}

export function TopicEditor({
  initialTopic,
  initialTitle = '',
  onSave,
  onDelete,
  onDiscard,
  isSaving,
  setRightMargin,
}: TopicEditorProps) {
  const isEditing = Boolean(initialTopic);
  const [title, setTitle] = useState(initialTopic?.title || initialTitle);
  const [slug, setSlug] = useState(initialTopic?.slug || titleToSlug(initialTitle));
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [topicType, setTopicType] = useState<'note' | 'comparison' | 'review' | 'blog' | 'challenge'>(
    initialTopic?.topicType || 'note'
  );
  const [parentSlug, setParentSlug] = useState<string>(initialTopic?.parentSlug || '');
  const [orderIndex, setOrderIndex] = useState<number>(initialTopic?.orderIndex ?? 0);
  const [ignorePrefixSorting, setIgnorePrefixSorting] = useState<boolean>(
    initialTopic?.ignorePrefixSorting ?? false
  );
  const [summary, setSummary] = useState(initialTopic?.summary || '');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(initialTopic?.tags || []);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'draft'>('saved');
  const [lastDraftTime, setLastDraftTime] = useState<string>('');
  const [showWikiModal, setShowWikiModal] = useState(false);
  const [showDiagramModal, setShowDiagramModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'manual' | 'markdown'>('manual');
  const [rawMarkdownInput, setRawMarkdownInput] = useState('');
  const [showPromptAssistant, setShowPromptAssistant] = useState(true);
  const [diagramPreviewCode, setDiagramPreviewCode] = useState(`graph TD
    Client[Client / Browser] -->|HTTP / TLS| CDN[Edge CDN / Proxy]
    CDN -->|Route| AppServer[App Server]
    AppServer -->|Cache| Redis[(Redis Cache)]
    AppServer -->|Query| DB[(Primary Database)]
`);
  const [wikiSearch, setWikiSearch] = useState('');

  const localStorageKey = `neurolink_draft_${slug || 'new'}`;

  // Handle auto slug on new topic creation
  useEffect(() => {
    if (!isEditing && !isSlugManual) {
      setSlug(titleToSlug(title));
    }
  }, [title, isEditing, isSlugManual]);

  // Mount the Prompt Library in the right margin rail
  useEffect(() => {
    if (setRightMargin) {
      if (showPromptAssistant) {
        setRightMargin(
          <PromptLibraryPanel
            currentTitle={title}
            topicType={topicType}
            onTopicTypeChange={(t) => {
              setTopicType(t);
              setSaveStatus('unsaved');
            }}
            onApplyPromptToAi={(promptTopic) => {
              setAiPrompt(promptTopic || title);
              setShowAiModal(true);
            }}
          />
        );
      } else {
        setRightMargin(null);
      }
    }
    return () => {
      if (setRightMargin) setRightMargin(null);
    };
  }, [setRightMargin, title, topicType, showPromptAssistant]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
      }),
      Highlight.configure({ multicolor: false }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-biro underline underline-offset-2',
        },
      }),
      Placeholder.configure({
        placeholder: 'Write your notes here... (type [[ to insert a link to another topic, or use Diagram in toolbar)',
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      ImageExtension.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: 'max-w-full h-auto border border-rule rounded my-4 mx-auto block',
        },
      }),
      WikiLinkExtension,
      WikiLinkSuggestionExtension,
    ],
    content: initialTopic?.content ? JSON.parse(initialTopic.content) : '',
    editorProps: {
      handlePaste: (view, event) => {
        const text = event.clipboardData?.getData('text/plain');
        if (text && /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(text.trim())) {
          event.preventDefault();
          const schema = view.state.schema;
          const node = schema.nodes.image.create({ src: text.trim() });
          const transaction = view.state.tr.replaceSelectionWith(node);
          view.dispatch(transaction);
          return true;
        }
        return false;
      },
    },
    onUpdate: () => {
      setSaveStatus('unsaved');
    },
  });

  // Populate editor content when initialTopic arrives or changes
  useEffect(() => {
    if (!editor) return;
    if (initialTopic?.content) {
      try {
        const parsed = typeof initialTopic.content === 'string'
          ? JSON.parse(initialTopic.content)
          : initialTopic.content;
        editor.commands.setContent(parsed);
      } catch (err) {
        console.warn('Could not parse initial topic content:', err);
      }
    }
  }, [editor, initialTopic]);

  // Drafts disabled per user request: "dont save anything draft"
  useEffect(() => {
    // Clear any legacy drafts from localStorage
    try {
      localStorage.removeItem(localStorageKey);
    } catch {}
  }, [localStorageKey]);

  // Warn on navigating away with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === 'unsaved') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveStatus]);

  // Tag addition
  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().toLowerCase().replace(/,/g, '');
      if (val && !tags.includes(val) && tags.length < 20) {
        setTags([...tags, val]);
        setTagInput('');
        setSaveStatus('unsaved');
      }
    }
  };

  const removeTag = (tToRemove: string) => {
    setTags(tags.filter((t) => t !== tToRemove));
    setSaveStatus('unsaved');
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all editor fields? All unsaved title, summary, tags, and content will be erased.')) {
      setTitle('');
      if (!isEditing) setSlug('');
      setSummary('');
      setTags([]);
      setTagInput('');
      if (editor) {
        editor.commands.clearContent();
      }
      setSaveStatus('unsaved');
    }
  };

  const handleParseFullMarkdown = () => {
    if (!rawMarkdownInput.trim() || !editor) return;
    const parsed = parseFullMarkdownTopic(rawMarkdownInput);

    if (parsed.title) {
      setTitle(parsed.title);
      if (!isEditing && !isSlugManual) {
        setSlug(titleToSlug(parsed.title));
      }
    }
    if (parsed.summary) {
      setSummary(parsed.summary);
    }
    if (parsed.tags.length > 0) {
      setTags(parsed.tags);
    }
    if (parsed.bodyHtml) {
      editor.commands.setContent(parsed.bodyHtml);
    }

    setSaveStatus('unsaved');
    setEditorMode('manual');
  };

  const handleManualSave = async () => {
    if (!title.trim()) {
      alert('Topic title is required.');
      return;
    }
    if (!slug.trim() || !isValidSlug(slug)) {
      alert('A valid URL slug is required.');
      return;
    }
    if (!editor) return;

    if (parentSlug.trim()) {
      const hasCycle = await wouldCreateCycle(slug, parentSlug.trim());
      if (hasCycle) {
        alert('Circular parent-child relationship detected. A topic cannot be its own parent or ancestor.');
        return;
      }
    }

    setSaveStatus('saving');
    const contentJson = JSON.stringify(editor.getJSON());
    const { outgoingLinks, headings, contentText } = extractLinksAndMetadata(editor.getJSON());

    try {
      await onSave({
        slug,
        title: title.trim(),
        summary: summary.trim(),
        content: contentJson,
        contentText,
        headings,
        outgoingLinks,
        tags,
        topicType,
        parentSlug: parentSlug.trim() || null,
        orderIndex: Number.isFinite(orderIndex) ? orderIndex : 0,
        ignorePrefixSorting,
        ...(initialTopic?.authorUid ? { authorUid: initialTopic.authorUid } : {}),
        ...(initialTopic?.authorEmail ? { authorEmail: initialTopic.authorEmail } : {}),
      });

      localStorage.removeItem(localStorageKey);
      setSaveStatus('saved');
    } catch (err: any) {
      alert(`Couldn't save: ${err.message || 'Unknown error'}`);
      setSaveStatus('unsaved');
    }
  };

  const insertWikiLinkFromModal = (targetSlug: string, targetTitle: string) => {
    if (!editor) return;
    editor.chain().focus().setWikiLink({ slug: targetSlug, label: targetTitle }).run();
    setShowWikiModal(false);
    setWikiSearch('');
  };

  const insertDiagram = () => {
    if (!editor) return;
    editor
      .chain()
      .focus()
      .insertContent({
        type: 'codeBlock',
        attrs: { language: 'mermaid' },
        content: [{ type: 'text', text: diagramPreviewCode.trim() }],
      })
      .run();
    setShowDiagramModal(false);
    setSaveStatus('unsaved');
  };

  const handleGenerateWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || !editor) return;

    setIsAiGenerating(true);
    setAiError(null);
    try {
      const generated = await generateTopicWithDeepSeek(aiPrompt.trim(), topicType);

      if (generated.title && (!title || !title.trim())) {
        setTitle(generated.title);
        if (!isEditing && !isSlugManual) {
          setSlug(titleToSlug(generated.title));
        }
      }
      if (generated.summary) {
        setSummary(generated.summary);
      }
      if (generated.tags && Array.isArray(generated.tags)) {
        setTags((prev) => Array.from(new Set([...prev, ...generated.tags])));
      }
      if (generated.contentHtml) {
        editor.commands.setContent(generated.contentHtml);
      }

      setSaveStatus('unsaved');
      setShowAiModal(false);
      setAiPrompt('');
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate topic with DeepSeek');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const insertImageFromModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim() || !editor) return;
    editor
      .chain()
      .focus()
      .setImage({
        src: imageUrl.trim(),
        alt: imageCaption.trim() || 'Illustration',
        title: imageCaption.trim() || undefined,
      })
      .run();
    setImageUrl('');
    setImageCaption('');
    setShowImageModal(false);
    setSaveStatus('unsaved');
  };

  const applyTemplate = (type: 'comparison' | 'review' | 'blog' | 'challenge') => {
    if (!editor) return;
    if (editor.getText().trim() && !window.confirm('Apply template? This will append structure to your editor.')) {
      return;
    }

    setTopicType(type);

    if (type === 'comparison') {
      editor
        .chain()
        .focus()
        .insertContent(`
<h2>Overview & Objectives</h2>
<p>Briefly describe the two technologies being compared and the architectural goals.</p>
<h2>Feature Matrix</h2>
<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Technology A</th>
      <th>Technology B</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Architecture</td>
      <td>Monolithic / Single-threaded</td>
      <td>Distributed / Multi-threaded</td>
    </tr>
    <tr>
      <td>Performance & Latency</td>
      <td>Sub-millisecond memory-first</td>
      <td>High-throughput batched IO</td>
    </tr>
    <tr>
      <td>Operational Complexity</td>
      <td>Minimal setup, local config</td>
      <td>Cluster management required</td>
    </tr>
  </tbody>
</table>
<h2>Trade-offs & Decision Guide</h2>
<p>When to select Technology A vs Technology B.</p>
`)
        .run();
    } else if (type === 'review') {
      editor
        .chain()
        .focus()
        .insertContent(`
<h2>Technology Stack Overview</h2>
<p>A technical assessment of the combined stack and design patterns.</p>
<h2>Integration Strengths</h2>
<ul>
  <li>Smooth interoperability and shared protocol support</li>
  <li>Unified developer experience and tooling</li>
</ul>
<h2>Pain Points & Friction</h2>
<ul>
  <li>Complex serialization boundaries</li>
  <li>Versioning and deployment coordination</li>
</ul>
<h2>Verdict & Recommendation</h2>
<p>Summary of long-term maintainability and performance observations.</p>
`)
        .run();
    } else if (type === 'blog') {
      editor
        .chain()
        .focus()
        .insertContent(`
<h2>The Problem Space</h2>
<p>Describe the technical challenge or historical context that necessitated this solution.</p>
<h2>Architectural Deep Dive</h2>
<p>Walk through the internal mechanics, memory model, and execution flow.</p>
<h2>Practical Takeaways</h2>
<p>Summarize critical lessons learned, key benchmarks, and actionable insights.</p>
`)
        .run();
    } else if (type === 'challenge') {
      editor
        .chain()
        .focus()
        .insertContent(`
<h2>System Context & Constraints</h2>
<p>Define the real-world operational scale (traffic volume, latency SLA, consistency requirements, network partitions, budget bounds).</p>
<h2>Architecture & Component Topology</h2>
<pre><code class="language-mermaid">graph TD
    Client[Client Gateway] --> LoadBalancer[L4 / L7 Load Balancer]
    LoadBalancer --> IngestionService[Stateless Ingestion Cluster]
    IngestionService --> Queue[Kafka / Event Stream]
    Queue --> Worker[Worker Fleet]
    Worker --> Storage[(Distributed Datastore)]
</code></pre>
<p>Outline data flow, concurrency controls, and failure domains.</p>
<h2>Failure Modes & Mitigations</h2>
<table>
  <thead>
    <tr>
      <th>Failure Scenario</th>
      <th>System Impact</th>
      <th>Mitigation Strategy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Cascading node outage</td>
      <td>Elevated latency & tail queue buildup</td>
      <td>Circuit breakers, backpressure & exponential backoff</td>
    </tr>
    <tr>
      <td>Network split / partition</td>
      <td>Potential split-brain or stale reads</td>
      <td>Raft consensus & bounded-staleness quorum reads</td>
    </tr>
    <tr>
      <td>Hot partitions / skew</td>
      <td>Single partition saturation</td>
      <td>Salted keys, consistent hashing & replica spreading</td>
    </tr>
  </tbody>
</table>
<h2>Key Trade-offs & Post-Mortem Lessons</h2>
<p><mark>System design is fundamentally the art of choosing which problems to live with.</mark> Document why alternative approaches were rejected and what invariants were prioritized.</p>
`)
        .run();
    }
  };

  const allTopics = getAllIndexedTopics();
  const filteredWikiTopics = allTopics.filter((t) =>
    t.title.toLowerCase().includes(wikiSearch.toLowerCase().trim())
  );

  return (
    <div className="relative border-l-2 border-ink pl-4 sm:pl-6 -ml-4 sm:-ml-6 py-2">
      {/* Editing indication label & Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rule mb-6 text-xs text-pencil">
        <div className="flex items-center space-x-3">
          <span className="font-semibold text-ink uppercase tracking-wider">
            {isEditing ? 'Editing topic' : 'New topic'}
          </span>
          <div className="inline-flex border border-rule rounded-xs overflow-hidden bg-margin">
            <button
              type="button"
              onClick={() => setEditorMode('manual')}
              className={`px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                editorMode === 'manual'
                  ? 'bg-ink text-paper'
                  : 'text-pencil hover:text-ink'
              }`}
            >
              Manual Editor
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('markdown')}
              className={`px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                editorMode === 'markdown'
                  ? 'bg-ink text-paper'
                  : 'text-pencil hover:text-ink'
              }`}
            >
              Paste Full Markdown
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {setRightMargin && (
            <button
              type="button"
              onClick={() => setShowPromptAssistant((prev) => !prev)}
              className="hidden lg:inline-flex items-center px-2 py-1 text-[11px] font-medium border border-rule bg-paper hover:border-biro text-pencil hover:text-biro rounded-xs transition-colors"
            >
              {showPromptAssistant ? 'Hide Prompt Assistant' : 'Show Prompt Assistant'}
            </button>
          )}
          <div className="flex items-center space-x-1.5 text-[11px]">
            {saveStatus === 'saving' && <span>Saving...</span>}
            {saveStatus === 'draft' && (
              <span>Draft saved at {lastDraftTime || 'recently'}</span>
            )}
            {saveStatus === 'unsaved' && <span className="text-amber-600 dark:text-amber-400 font-medium">Unsaved changes</span>}
            {saveStatus === 'saved' && (
              <span className="text-ink flex items-center gap-1">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                <span>All changes saved</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleManualSave}
            disabled={isSaving}
            className="bg-biro text-white text-xs font-semibold px-3.5 py-1.5 rounded-xs hover:opacity-90 disabled:opacity-50 transition-opacity shadow-2xs"
          >
            {isSaving ? 'Saving...' : 'Save Article'}
          </button>
        </div>
      </div>

      {/* Paste Full Markdown Mode */}
      {editorMode === 'markdown' && (
        <div className="mb-8 p-4 border border-rule bg-margin/40 rounded-xs space-y-3 font-sans">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-semibold text-base text-ink">
                Import Entire Markdown Document
              </h3>
              <p className="text-xs text-pencil mt-0.5">
                Paste the complete single markdown block (with <code className="bg-paper px-1 border border-rule">TITLE:</code>, <code className="bg-paper px-1 border border-rule">SUMMARY:</code>, <code className="bg-paper px-1 border border-rule">TAGS:</code>, and <code className="bg-paper px-1 border border-rule">BODY:</code>). Everything will be parsed automatically.
              </p>
            </div>
          </div>

          <textarea
            value={rawMarkdownInput}
            onChange={(e) => setRawMarkdownInput(e.target.value)}
            rows={16}
            placeholder={`TITLE:\nYour Topic Title\n\nSUMMARY:\n1-2 sentence overview (max 280 chars)\n\nTAGS:\ntag1, tag2, tag3\n\nBODY:\n## First Section\n...`}
            className="w-full p-3 bg-paper border border-rule text-xs font-mono text-ink placeholder:text-pencil/70 focus:outline-none focus:border-ink rounded-xs leading-relaxed"
          />

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setRawMarkdownInput('')}
              className="text-xs text-pencil hover:text-redline transition-colors"
            >
              Clear input
            </button>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setEditorMode('manual')}
                className="px-3 py-1.5 text-xs text-pencil hover:text-ink border border-rule bg-paper rounded-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleParseFullMarkdown}
                disabled={!rawMarkdownInput.trim()}
                className="px-4 py-1.5 text-xs font-medium bg-ink text-paper hover:opacity-90 disabled:opacity-50 rounded-xs transition-opacity"
              >
                Parse &amp; Fill Editor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Title & Slug */}
      <div className="mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSaveStatus('unsaved');
          }}
          placeholder="Topic title..."
          maxLength={150}
          className="w-full font-sans font-bold text-[28px] leading-tight text-ink bg-transparent border-b border-rule focus:border-biro pb-2 placeholder:text-pencil/60 focus:outline-none transition-colors"
        />

        {/* Slug Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5 text-xs text-pencil">
          <div className="flex items-center space-x-1.5">
            <span>Slug: /t/</span>
            {isEditing ? (
              <span className="font-mono text-ink">{slug}</span>
            ) : (
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setIsSlugManual(true);
                  setSaveStatus('unsaved');
                }}
                placeholder="topic-slug"
                className="font-mono bg-margin/60 px-1.5 py-0.5 border border-rule focus:border-biro text-ink text-xs focus:outline-none rounded-xs"
              />
            )}
          </div>

          <label className="inline-flex items-center space-x-1.5 cursor-pointer text-pencil hover:text-ink select-none text-[11px]">
            <input
              type="checkbox"
              checked={!ignorePrefixSorting}
              onChange={(e) => {
                setIgnorePrefixSorting(!e.target.checked);
                setSaveStatus('unsaved');
              }}
              className="accent-biro rounded"
            />
            <span title="If checked, titles starting with symbols like _ or # are categorized under the letter immediately following">
              Categorize by immediate letter if title begins with symbol
            </span>
          </label>
        </div>
      </div>

      {/* Compact 2-Column Metadata Grid (Topic Type, Parent Hub & Tags) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 p-3 bg-margin/30 border border-rule rounded-xs">
        <div>
          <label className="block text-[11px] font-semibold text-pencil uppercase tracking-wider mb-1">
            Topic Type
          </label>
          <select
            value={topicType}
            onChange={(e) => {
              setTopicType(e.target.value as any);
              setSaveStatus('unsaved');
            }}
            className="w-full bg-paper border border-rule focus:border-biro px-2.5 py-1.5 text-xs text-ink focus:outline-none rounded-xs"
          >
            <option value="note">Study Note (Standard)</option>
            <option value="comparison">Technology Comparison</option>
            <option value="review">Technology Review</option>
            <option value="blog">Technical Blog / Essay</option>
            <option value="challenge">Real Life Design Challenge</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-[11px] font-semibold text-pencil uppercase tracking-wider mb-1">
              Parent Topic (Optional)
            </label>
            <select
              value={parentSlug}
              onChange={(e) => {
                setParentSlug(e.target.value);
                setSaveStatus('unsaved');
              }}
              className="w-full bg-paper border border-rule focus:border-biro px-2 py-1.5 text-xs text-ink focus:outline-none rounded-xs"
            >
              <option value="">Standalone Topic (No Parent)</option>
              {allTopics
                .filter((t) => t.slug !== slug)
                .map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.title} (/t/{t.slug})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-pencil uppercase tracking-wider mb-1">
              Order
            </label>
            <input
              type="number"
              min={0}
              value={orderIndex}
              onChange={(e) => {
                setOrderIndex(parseInt(e.target.value, 10) || 0);
                setSaveStatus('unsaved');
              }}
              className="w-full bg-paper border border-rule focus:border-biro px-2 py-1.5 text-xs text-ink focus:outline-none rounded-xs"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-semibold text-pencil uppercase tracking-wider mb-1">
            Tags (press Enter or comma)
          </label>
          <div className="flex flex-wrap items-center gap-1.5 border border-rule focus-within:border-biro px-2 py-1 bg-paper rounded-xs min-h-[30px]">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center text-[11px] bg-margin text-ink border border-rule px-1.5 py-0.5 rounded-xs"
              >
                {t}
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  className="ml-1 text-pencil hover:text-redline focus:outline-none"
                >
                  &times;
                </button>
              </span>
            ))}
            {tags.length < 20 && (
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={tags.length === 0 ? 'e.g. algorithms, searching' : 'add tag...'}
                className="flex-1 min-w-[100px] bg-transparent text-xs text-ink placeholder:text-pencil focus:outline-none"
              />
            )}
          </div>
        </div>
      </div>

      {/* Sleek 2-Row Summary Field with integrated counter */}
      <div className="mb-4 relative">
        <textarea
          value={summary}
          onChange={(e) => {
            setSummary(e.target.value);
            setSaveStatus('unsaved');
          }}
          maxLength={280}
          rows={2}
          placeholder="Summary (1–2 sentence overview, max 280 characters)..."
          className="w-full bg-paper border border-rule focus:border-biro p-2.5 pr-16 text-sm font-sans text-ink placeholder:text-pencil/70 focus:outline-none rounded-xs resize-none"
        />
        <span className="absolute bottom-2 right-2.5 text-[10px] font-mono text-pencil pointer-events-none">
          {summary.length} / 280
        </span>
      </div>

      {/* Toolbar with Diagram Support - Sticky directly under 52px navbar */}
      <div className="sticky top-[52px] z-30 mb-4 bg-paper py-2 -mx-2 px-2 border-b border-rule shadow-xs">
        <Toolbar
          editor={editor}
          onOpenWikiPicker={() => setShowWikiModal(true)}
          onInsertMermaid={() => setShowDiagramModal(true)}
          onInsertImage={() => setShowImageModal(true)}
          onSave={handleManualSave}
          isSaving={isSaving}
        />
      </div>

      {/* Editor Content Area */}
      <div className="min-h-[420px] border border-rule bg-paper p-5 prose-wiki max-w-[78ch] leading-[1.65] relative rounded-xs">
        <EditorContent editor={editor} />
        <SelectionLinkModal editor={editor} />
      </div>

      {/* Action Buttons */}
      <div className="mt-8 pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleManualSave}
            disabled={isSaving}
            className="bg-ink text-paper text-sm font-sans font-medium px-4 py-2 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isSaving ? 'Saving topic...' : 'Save topic'}
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="text-sm font-sans text-pencil hover:text-redline border border-rule hover:border-redline px-3 py-1.5 transition-colors"
            title="Clear title, summary, tags, and editor body"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="text-sm font-sans text-pencil hover:text-ink px-2 py-1 transition-colors"
          >
            Discard changes
          </button>
        </div>

        {isEditing && onDelete && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete "${title}"? Links to it will become red links.`)) {
                onDelete();
              }
            }}
            className="text-sm font-sans text-redline hover:underline px-2 py-1 transition-colors"
          >
            Delete topic
          </button>
        )}
      </div>

      {/* DeepSeek AI Generator Modal */}
      {showAiModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/20"
          onClick={() => !isAiGenerating && setShowAiModal(false)}
        >
          <div
            className="w-full max-w-lg bg-paper border border-rule shadow-lg p-5 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rule pb-2 mb-3">
              <span className="font-serif font-semibold text-base text-ink flex items-center gap-1.5">
                <span className="bg-marker text-marker-text px-1 text-xs">AI</span>
                Generate Topic with DeepSeek
              </span>
              <button
                type="button"
                disabled={isAiGenerating}
                onClick={() => setShowAiModal(false)}
                className="text-xs text-pencil hover:text-ink disabled:opacity-30"
              >
                &times; Close
              </button>
            </div>

            {aiError && (
              <div className="mb-3 p-2 bg-margin border border-redline text-xs text-redline">
                {aiError}
              </div>
            )}

            <form onSubmit={handleGenerateWithAi} className="space-y-3">
              <div>
                <label className="block text-xs text-pencil mb-1">
                  Topic Concept or Question:
                </label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Raft Consensus Algorithm, Webhooks vs WebSockets, Zero-Copy Networking in Linux..."
                  rows={3}
                  required
                  autoFocus
                  disabled={isAiGenerating}
                  className="w-full text-xs p-2.5 bg-margin border border-rule text-ink focus:outline-none"
                />
              </div>

              <div className="text-[11px] text-pencil leading-relaxed bg-margin p-2 border border-rule">
                DeepSeek will automatically generate the <strong>title</strong>, a concise <strong>summary</strong> (&lt;280 chars), relevant <strong>tags</strong>, a structured <strong>Table of Contents</strong>, inline <strong>[[wiki-links]]</strong>, a <strong>Mermaid diagram</strong>, and <strong>comparison tables</strong> formatted for Neurolink.
              </div>

              <div className="pt-2 text-right space-x-2">
                <button
                  type="button"
                  disabled={isAiGenerating}
                  onClick={() => setShowAiModal(false)}
                  className="text-xs text-pencil hover:text-ink px-2 py-1 disabled:opacity-30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAiGenerating || !aiPrompt.trim()}
                  className="bg-ink text-paper text-xs font-medium px-4 py-1.5 hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {isAiGenerating ? (
                    <>
                      <span className="animate-spin text-sm">⟳</span>
                      <span>Generating with DeepSeek...</span>
                    </>
                  ) : (
                    <span>Generate topic</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Insert Modal */}
      {showImageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/20"
          onClick={() => setShowImageModal(false)}
        >
          <div
            className="w-full max-w-md bg-paper border border-rule shadow-lg p-5 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rule pb-2 mb-3">
              <span className="font-serif font-semibold text-base text-ink">
                Insert Image by URL
              </span>
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="text-xs text-pencil hover:text-ink"
              >
                &times; Close
              </button>
            </div>

            <form onSubmit={insertImageFromModal} className="space-y-3">
              <div>
                <label className="block text-xs text-pencil mb-1">Image Address URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/diagram.png"
                  required
                  autoFocus
                  className="w-full text-xs p-2 bg-margin border border-rule text-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-pencil mb-1">Caption / Alt Text (Optional)</label>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Figure 1: Architecture diagram"
                  className="w-full text-xs p-2 bg-margin border border-rule text-ink focus:outline-none"
                />
              </div>

              {imageUrl.trim() && (
                <div>
                  <div className="text-[11px] text-pencil mb-1">Preview:</div>
                  <div className="border border-rule p-2 max-h-40 overflow-hidden flex items-center justify-center bg-paper">
                    <img
                      src={imageUrl.trim()}
                      alt="Preview"
                      className="max-h-36 max-w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 text-right space-x-2">
                <button
                  type="button"
                  onClick={() => setShowImageModal(false)}
                  className="text-xs text-pencil hover:text-ink px-2 py-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-ink text-paper text-xs font-medium px-4 py-1.5 hover:opacity-90"
                >
                  Insert image
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mermaid Diagram Insert Modal */}
      {showDiagramModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/20"
          onClick={() => setShowDiagramModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-paper border border-rule shadow-lg p-5 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-rule pb-2 mb-3">
              <span className="font-serif font-semibold text-base text-ink">
                Insert Mermaid diagram
              </span>
              <button
                type="button"
                onClick={() => setShowDiagramModal(false)}
                className="text-xs text-pencil hover:text-ink"
              >
                &times; Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-pencil">Diagram code:</label>
                  <div className="flex gap-2 text-[11px] text-biro">
                    <button
                      type="button"
                      onClick={() =>
                        setDiagramPreviewCode(`graph TD
    Client[Client / Browser] -->|HTTP / TLS| CDN[Edge CDN / Proxy]
    CDN -->|Route| AppServer[App Server]
    AppServer -->|Cache| Redis[(Redis Cache)]
    AppServer -->|Query| DB[(Primary Database)]
`)
                      }
                      className="hover:underline"
                    >
                      Architecture
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDiagramPreviewCode(`sequenceDiagram
    autonumber
    Client->>Server: POST /login (credentials)
    Server-->>Client: 200 OK (JWT Session)
    Client->>Server: GET /api/data (Bearer Token)
    Server-->>Client: 200 OK (Protected JSON)
`)
                      }
                      className="hover:underline"
                    >
                      Sequence
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDiagramPreviewCode(`flowchart LR
    A[Start] --> B{Is input valid?}
    B -- Yes --> C[Process Data]
    B -- No --> D[Return 400 Bad Request]
    C --> E[Done]
`)
                      }
                      className="hover:underline"
                    >
                      Flowchart
                    </button>
                  </div>
                </div>
                <textarea
                  value={diagramPreviewCode}
                  onChange={(e) => setDiagramPreviewCode(e.target.value)}
                  rows={9}
                  className="w-full font-mono text-xs p-2 bg-margin border border-rule text-ink focus:outline-none"
                  placeholder="Enter Mermaid diagram code..."
                />
              </div>

              <div>
                <div className="text-xs text-pencil mb-1">Live preview:</div>
                <div className="border border-rule bg-paper p-2 max-h-56 overflow-auto">
                  <MermaidDiagram code={diagramPreviewCode} />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-rule flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowDiagramModal(false)}
                className="text-xs text-pencil hover:text-ink px-2 py-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={insertDiagram}
                className="bg-ink text-paper text-xs font-medium px-4 py-1.5 hover:opacity-90"
              >
                Insert diagram into note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Topic Link Picker Modal */}
      {showWikiModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/20"
          onClick={() => setShowWikiModal(false)}
        >
          <div
            className="w-full max-w-sm bg-paper border border-rule shadow-lg p-4 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-serif font-semibold text-base mb-2 text-ink">
              Insert topic link
            </div>
            <input
              type="text"
              value={wikiSearch}
              onChange={(e) => setWikiSearch(e.target.value)}
              placeholder="Search or enter new topic title..."
              className="w-full border border-rule p-2 text-sm bg-paper text-ink mb-3 focus:outline-none"
              autoFocus
            />
            <div className="max-h-48 overflow-y-auto space-y-1">
              {filteredWikiTopics.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => insertWikiLinkFromModal(t.slug, t.title)}
                  className="w-full text-left p-1.5 text-xs text-pencil hover:text-ink hover:bg-margin truncate block"
                >
                  {t.title}
                </button>
              ))}
              {wikiSearch.trim() && (
                <button
                  type="button"
                  onClick={() =>
                    insertWikiLinkFromModal(
                      titleToSlug(wikiSearch.trim()),
                      wikiSearch.trim()
                    )
                  }
                  className="w-full text-left p-1.5 text-xs text-redline hover:bg-margin italic block"
                >
                  Create &ldquo;{wikiSearch.trim()}&rdquo; (red link)
                </button>
              )}
            </div>
            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={() => setShowWikiModal(false)}
                className="text-xs text-pencil hover:text-ink"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
