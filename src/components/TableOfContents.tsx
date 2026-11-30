import { useState, useEffect } from 'react';
import { TopicHeading } from '../lib/types';

interface TableOfContentsProps {
  headings: TopicHeading[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: '0px 0px -65% 0px',
        threshold: 0.1,
      }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <div className="sticky top-[70px] max-h-[calc(100vh-90px)] overflow-y-auto pr-2 text-xs font-sans select-none">
      <div className="text-[11px] font-semibold text-pencil uppercase tracking-wider mb-2.5 pb-1 border-b border-rule">
        Contents
      </div>
      <nav className="space-y-1">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`block text-[12.5px] py-1 leading-snug transition-colors ${
                h.level === 3 ? 'pl-2.5 text-pencil' : 'pl-0'
              } ${
                isActive
                  ? 'text-biro font-semibold border-l-2 border-biro pl-2 -ml-[9px] bg-margin/40'
                  : 'text-pencil hover:text-ink'
              }`}
            >
              {h.text}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
