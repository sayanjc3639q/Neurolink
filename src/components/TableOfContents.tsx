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
    <div className="text-xs font-sans select-none">
      <div className="text-[11px] font-semibold text-pencil uppercase tracking-wider mb-2.5 pb-1 border-b border-rule">
        Contents
      </div>
      <nav className="space-y-0.5">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`block text-[12px] py-1 leading-snug transition-colors rounded-xs ${
                h.level === 3 ? 'pl-3 text-pencil' : 'pl-1.5'
              } ${
                isActive
                  ? 'text-biro font-semibold border-l-2 border-biro bg-margin/50'
                  : 'text-pencil hover:text-ink hover:bg-margin/30'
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
