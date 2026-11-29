import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  children: React.ReactNode;
  rawCode: string;
}

export function CodeBlock({ children, rawCode }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy code snippet:', err);
    }
  };

  return (
    <div className="relative group my-4">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity bg-paper border border-rule hover:border-ink text-pencil hover:text-ink text-xs px-2 py-1 flex items-center space-x-1.5 shadow-xs font-sans rounded-xs z-10"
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
      <pre className="overflow-x-auto bg-margin/50 border border-rule p-4 rounded-xs text-sm font-mono leading-relaxed">
        <code>{children}</code>
      </pre>
    </div>
  );
}
