import { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

interface CodeBlockProps {
  children: React.ReactNode;
  rawCode: string;
  language?: string;
}

export function CodeBlock({ children, rawCode, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  // Guess language if not provided
  const detectLanguage = (code: string): string => {
    if (language && language !== 'text') return language;
    const trimmed = code.trim();
    if (/^(def\s+|import\s+.*from|print\(|class\s+.*:)/m.test(trimmed)) return 'python';
    if (/^(const\s+|let\s+|function\s+|console\.log|import\s+)/m.test(trimmed)) return 'typescript';
    if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE)\b/i.test(trimmed)) return 'sql';
    if (/^(\$|#!\/bin\/bash|curl\s+|npm\s+|git\s+)/m.test(trimmed)) return 'bash';
    if (/^(fn\s+main|pub\s+struct|let\s+mut|impl\b)/m.test(trimmed)) return 'rust';
    if (/^(package\s+main|func\s+main)/m.test(trimmed)) return 'go';
    if (/^(<\?php|\$this->)/m.test(trimmed)) return 'php';
    if (/[{}]/.test(trimmed) && /;\s*$/.test(trimmed)) return 'javascript';
    return 'code';
  };

  const displayLang = detectLanguage(rawCode);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy code snippet:', err);
    }
  };

  // Count lines for code statistics
  const lineCount = rawCode.trim().split('\n').length;

  return (
    <div className="my-6 border border-rule bg-paper rounded-xs overflow-hidden shadow-xs font-sans group">
      {/* Code Block Header */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-margin border-b border-rule text-xs select-none">
        <div className="flex items-center space-x-2">
          {/* Subtle terminal dots */}
          <div className="flex items-center space-x-1.5 opacity-60">
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-rule border border-ink/20"></span>
          </div>
          <span className="text-pencil font-mono text-[11px] uppercase tracking-wider pl-1 flex items-center gap-1">
            <Terminal className="w-3 h-3 text-pencil" />
            <span>{displayLang}</span>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-[11px] font-mono text-pencil hidden sm:inline">
            {lineCount} line{lineCount === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-2 py-0.5 bg-paper border border-rule hover:border-ink hover:text-ink text-pencil text-xs transition-colors rounded-xs focus:outline-none"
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

      {/* Code Body */}
      <pre className="overflow-x-auto p-4 bg-margin/30 text-ink font-mono text-[13px] leading-relaxed">
        <code>{children}</code>
      </pre>
    </div>
  );
}
