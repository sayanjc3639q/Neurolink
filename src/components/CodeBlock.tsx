import { useState, useMemo } from 'react';
import { Copy, Check, Terminal, WrapText } from 'lucide-react';
import { common, createLowlight } from 'lowlight';

const lowlight = createLowlight(common);

interface CodeBlockProps {
  children?: React.ReactNode;
  rawCode: string;
  language?: string;
}

const LANG_ALIASES: Record<string, string> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  'c++': 'cpp',
  yml: 'yaml',
  md: 'markdown',
};

export function CodeBlock({ rawCode, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  // Normalize and detect language
  const detectLanguage = (code: string): string => {
    if (language && language !== 'text' && language !== 'code' && language !== 'plaintext') {
      const clean = language.toLowerCase().trim();
      return LANG_ALIASES[clean] || clean;
    }
    const trimmed = code.trim();
    if (/^(def\s+|import\s+.*from|print\(|class\s+.*:)/m.test(trimmed)) return 'python';
    if (/^(const\s+|let\s+|function\s+|console\.log|import\s+)/m.test(trimmed)) return 'typescript';
    if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE TABLE)\b/i.test(trimmed)) return 'sql';
    if (/^(\$|#!\/bin\/(?:ba)?sh|curl\s+|npm\s+|git\s+|svn\s+|svnadmin\s+|mkdir\s+|echo\s+|cd\s+|ls\s+)/m.test(trimmed)) return 'bash';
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
    <div className="my-3 border border-[#99B3D6] dark:border-rule bg-[#F7F9FC] dark:bg-[#1f1f1f] rounded-[2px] overflow-hidden font-sans">
      {/* Classic Yahoo! Utility Header Bar */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-[#DCE4F5] dark:bg-[#252525] border-b border-[#99B3D6] dark:border-rule text-[11px] select-none">
        <div className="flex items-center space-x-2">
          <Terminal className="w-3.5 h-3.5 text-[#003399] dark:text-biro" />
          <span className="font-bold uppercase tracking-wider text-[#003399] dark:text-biro">
            {detectedLang}
          </span>
          <span className="text-pencil">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => setWrapLines((prev) => !prev)}
            className={`flex items-center space-x-1 px-2 py-0.5 border border-[#99B3D6] dark:border-rule text-[11px] transition-colors ${
              wrapLines
                ? 'bg-[#003399] text-white font-semibold'
                : 'bg-paper hover:bg-[#EEF3FB] text-ink'
            }`}
          >
            <WrapText className="w-3 h-3" />
            <span>Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center space-x-1 px-2 py-0.5 border border-[#99B3D6] dark:border-rule bg-paper hover:bg-[#EEF3FB] text-ink text-[11px] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[#008000]" />
                <span className="text-[#008000] font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-pencil" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Content */}
      <pre
        className={`px-3.5 py-3 text-[13px] leading-[1.55] text-[#111111] dark:text-ink selection:bg-biro/20 ${
          wrapLines ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto whitespace-pre'
        }`}
        style={{ fontFamily: "'Consolas', 'Courier New', monospace" }}
      >
        <code className="block">{highlightedNodes}</code>
      </pre>
    </div>
  );
}
