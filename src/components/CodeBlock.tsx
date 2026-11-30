import { useState, useMemo } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { common, createLowlight } from 'lowlight';

const lowlight = createLowlight(common);

interface CodeBlockProps {
  children?: React.ReactNode;
  rawCode: string;
  language?: string;
}

export function CodeBlock({ rawCode, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  // Detect language
  const detectLanguage = (code: string): string => {
    if (language && language !== 'text' && language !== 'code') return language.toLowerCase();
    const trimmed = code.trim();
    if (/^(def\s+|import\s+.*from|print\(|class\s+.*:)/m.test(trimmed)) return 'python';
    if (/^(const\s+|let\s+|function\s+|console\.log|import\s+)/m.test(trimmed)) return 'typescript';
    if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE)\b/i.test(trimmed)) return 'sql';
    if (/^(\$|#!\/bin\/bash|curl\s+|npm\s+|git\s+)/m.test(trimmed)) return 'bash';
    if (/^(fn\s+main|pub\s+struct|let\s+mut|impl\b)/m.test(trimmed)) return 'rust';
    if (/^(package\s+main|func\s+main)/m.test(trimmed)) return 'go';
    if (/^(<\?php|\$this->)/m.test(trimmed)) return 'php';
    if (/[{}]/.test(trimmed) && /;\s*$/.test(trimmed)) return 'javascript';
    return 'plaintext';
  };

  const detectedLang = detectLanguage(rawCode);

  // Perform syntax highlighting via lowlight
  const highlightedNodes = useMemo(() => {
    try {
      const langToUse = lowlight.registered(detectedLang) ? detectedLang : 'plaintext';
      const tree = lowlight.highlight(langToUse, rawCode);

      // Recursive AST to React element renderer
      const renderAstNode = (node: any, key: number | string): React.ReactNode => {
        if (node.type === 'text') {
          return node.value;
        }
        if (node.type === 'element') {
          const className = (node.properties?.className || []).join(' ');
          return (
            <span key={key} className={className}>
              {node.children?.map((child: any, i: number) => renderAstNode(child, i))}
            </span>
          );
        }
        return null;
      };

      return tree.children.map((child: any, i: number) => renderAstNode(child, i));
    } catch {
      return rawCode;
    }
  }, [rawCode, detectedLang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy code snippet:', err);
    }
  };

  const lineCount = rawCode.trim().split('\n').length;

  return (
    <div className="my-5 border border-rule bg-margin/30 dark:bg-[#1f1f1f] rounded-xs overflow-hidden shadow-2xs font-sans group">
      {/* Code Block Header */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-margin/70 dark:bg-[#252525] border-b border-rule text-xs select-none">
        <div className="flex items-center space-x-2">
          {/* Mac/Linux terminal dots */}
          <div className="flex items-center space-x-1.5 opacity-60">
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
          </div>
          <span className="text-pencil font-mono text-[11px] uppercase tracking-wider pl-1 flex items-center gap-1 font-semibold">
            <Terminal className="w-3 h-3 text-pencil" />
            <span>{detectedLang}</span>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-[11px] font-mono text-pencil hidden sm:inline">
            {lineCount} line{lineCount === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-2 py-0.5 bg-paper dark:bg-[#1a1a1a] border border-rule hover:border-ink hover:text-ink text-pencil text-xs transition-colors rounded-xs focus:outline-none"
            title="Copy code to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-biro" />
                <span className="text-[11px] font-medium text-biro">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="text-[11px]">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Syntax Highlighted Code Body */}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink selection:bg-biro/20">
        <code className={`hljs language-${detectedLang}`}>{highlightedNodes}</code>
      </pre>
    </div>
  );
}
