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
    <div className="border border-rule bg-paper text-xs font-sans select-none">
      <div className="bg-[#FFF2CC] dark:bg-margin text-ink font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 border-b border-rule">
        Contents
      </div>
      <nav className="p-2 space-y-1">
        {headings.map((h, i) => {
          const isActive = activeId === h.id;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                let target = document.getElementById(h.id);
                if (!target) {
                  const headingsEls = Array.from(document.querySelectorAll('.prose-wiki h2, .prose-wiki h3'));
                  target = (headingsEls.find((el) => el.textContent?.trim() === h.text.trim()) as HTMLElement) || null;
                }
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  window.history.replaceState(null, '', `#${target.id || h.id}`);
                  setActiveId(h.id);
                }
              }}
              className={`flex items-start gap-1 text-[12px] py-0.5 leading-snug underline ${
                h.level === 3 ? 'pl-3' : 'pl-0'
              } ${
                isActive
                  ? 'text-[#CC0000] dark:text-biro font-bold'
                  : 'text-biro hover:text-[#CC0000]'
              }`}
            >
              <span className="shrink-0 w-3 text-[10px] no-underline">
                {isActive ? '▸' : `${i + 1}.`}
              </span>
              <span>{h.text}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
