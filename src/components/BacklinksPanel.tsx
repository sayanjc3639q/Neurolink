import { Link } from 'react-router-dom';
import { Topic } from '../lib/types';

interface BacklinksPanelProps {
  backlinks: Topic[];
  loading?: boolean;
}

export function BacklinksPanel({ backlinks, loading }: BacklinksPanelProps) {
  return (
    <div className="border border-rule bg-paper flex flex-col">
      <div className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink font-bold text-[11px] font-sans uppercase tracking-wider px-2.5 py-1 border-b border-rule select-none">
        Linked from
      </div>
      <div className="p-2">
        {loading ? (
          <div className="space-y-2">
            <div className="h-4 bg-margin animate-pulse w-3/4"></div>
            <div className="h-4 bg-margin animate-pulse w-1/2"></div>
          </div>
        ) : backlinks.length === 0 ? (
          <p className="text-[12px] text-pencil italic">No topics link here yet.</p>
        ) : (
          <ul className="space-y-1">
            {backlinks.map((b) => (
              <li key={b.slug}>
                <Link
                  to={`/t/${b.slug}`}
                  className="text-[12px] underline text-biro hover:text-[#CC0000] block truncate"
                  title={b.title}
                >
                  • {b.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
