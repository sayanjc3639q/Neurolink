import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Shuffle,
  Sparkles,
  History,
  TrendingUp,
  Tag,
  ArrowRight,
  PlusCircle,
  Compass,
} from 'lucide-react';
import { getRecentChanges } from '../lib/topicsApi';
import { getAllIndexedTopics } from '../lib/searchIndex';
import { Topic } from '../lib/types';
import { TagChips } from '../components/TagChips';
import { NeurolinkLogo } from '../components/NeurolinkLogo';
import { useAuth } from '../hooks/useAuth';

export default function Home({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [recentTopics, setRecentTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyTopics, setHistoryTopics] = useState<Array<{ slug: string; title: string }>>([]);
  const [popularTags, setPopularTags] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const navigate = useNavigate();
  const { isOwner } = useAuth();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('neurolink_reading_history');
      if (saved) setHistoryTopics(JSON.parse(saved).slice(0, 5));
    } catch {}

    const allIndexed = getAllIndexedTopics();
    setTotalCount(allIndexed.length);

    getRecentChanges(8)
      .then((data) => {
        setRecentTopics(data);
        // Extract distinct tags from loaded recent topics
        const tagCounts = new Map<string, number>();
        data.forEach((t) => {
          t.tags?.forEach((tag) => {
            const clean = tag.trim().toLowerCase();
            tagCounts.set(clean, (tagCounts.get(clean) || 0) + 1);
          });
        });
        const sorted = Array.from(tagCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([t]) => t)
          .slice(0, 10);
        setPopularTags(sorted);
      })
      .catch((err) => console.warn('Could not load recent topics', err))
      .finally(() => setLoading(false));
  }, []);

  const handleRandom = () => {
    const all = getAllIndexedTopics();
    if (all.length > 0) {
      const random = all[Math.floor(Math.random() * all.length)];
      navigate(`/t/${random.slug}`);
    } else {
      navigate('/topics');
    }
  };

  const featuredTopic = recentTopics[0];
  const listTopics = recentTopics.slice(1);

  return (
    <div className="space-y-12 pb-16">
      {/* Yahoo Era Portal Masthead */}
      <section className="pt-2 pb-6 border-b border-rule">
        <div className="flex items-baseline justify-between mb-3">
          <div className="flex items-center space-x-3">
            <NeurolinkLogo className="w-10 h-10 text-biro" size={40} />
            <h1 className="font-serif font-extrabold text-4xl sm:text-5xl text-biro tracking-tight">
              Neurolink!
            </h1>
            <span className="font-mono text-xs uppercase tracking-widest text-biro bg-margin border border-rule px-2 py-0.5 rounded-xs font-semibold">
              Portal
            </span>
          </div>
          {totalCount > 0 && (
            <span className="text-xs font-mono text-pencil hidden sm:inline">
              {totalCount} topic{totalCount === 1 ? '' : 's'} indexed
            </span>
          )}
        </div>

        <p className="font-serif italic text-lg sm:text-xl text-pencil max-w-2xl leading-relaxed">
          An interconnected web of technical notes, comparative architectures, systems engineering,
          and living software references.
        </p>

        {/* Global Search Banner */}
        <div
          onClick={onOpenSearch}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenSearch();
          }}
          className="mt-6 w-full bg-paper border-2 border-biro/70 hover:border-biro p-3.5 sm:p-4 text-pencil cursor-pointer flex items-center justify-between shadow-xs hover:text-ink transition-all rounded-xs group"
        >
          <div className="flex items-center space-x-3">
            <Search className="w-5 h-5 text-pencil group-hover:text-ink transition-colors" />
            <span className="font-sans text-sm sm:text-base">
              Search topics, tags, algorithms, notes...
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <kbd className="font-mono text-xs border border-rule px-2 py-0.5 text-pencil bg-margin rounded-xs">
              Ctrl K
            </kbd>
            <kbd className="font-mono text-xs border border-rule px-2 py-0.5 text-pencil bg-margin rounded-xs">
              /
            </kbd>
          </div>
        </div>

        {/* Quick Action Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-sans">
          <button
            type="button"
            onClick={handleRandom}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-margin border border-rule hover:border-ink text-pencil hover:text-ink transition-colors rounded-xs"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random topic</span>
          </button>
          <Link
            to="/topics"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-margin border border-rule hover:border-ink text-pencil hover:text-ink transition-colors rounded-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Browse A–Z</span>
          </Link>
          <Link
            to="/recent"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-margin border border-rule hover:border-ink text-pencil hover:text-ink transition-colors rounded-xs"
          >
            <History className="w-3.5 h-3.5" />
            <span>Changelog</span>
          </Link>
          {isOwner && (
            <Link
              to="/new"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-ink text-paper hover:opacity-90 transition-opacity rounded-xs font-medium"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create topic</span>
            </Link>
          )}
        </div>
      </section>

      {/* Featured / Lead Article of the Day */}
      {featuredTopic && (
        <section>
          <div className="flex items-center space-x-2 text-pencil text-xs font-mono uppercase tracking-wider mb-4 border-b border-rule pb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-biro" />
            <span>Latest Publication</span>
          </div>

          <div className="p-5 sm:p-7 border border-rule bg-margin/30 hover:border-ink transition-colors rounded-xs group">
            <div className="flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-pencil">
                  {featuredTopic.updatedAt?.toDate
                    ? featuredTopic.updatedAt.toDate().toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'Recently updated'}
                </span>
                <Link
                  to={`/t/${featuredTopic.slug}`}
                  className="text-xs font-sans font-medium text-biro flex items-center space-x-1 group-hover:translate-x-0.5 transition-transform"
                >
                  <span>Read note</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <Link to={`/t/${featuredTopic.slug}`}>
                <h2 className="font-serif font-bold text-2xl sm:text-3xl text-ink hover:text-biro transition-colors leading-tight">
                  {featuredTopic.title}
                </h2>
              </Link>

              {featuredTopic.summary && (
                <p className="font-serif italic text-base text-ink/80 leading-relaxed">
                  {featuredTopic.summary}
                </p>
              )}

              {featuredTopic.tags && featuredTopic.tags.length > 0 && (
                <div className="pt-2">
                  <TagChips tags={featuredTopic.tags} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Continue Reading / Reading History */}
      {historyTopics.length > 0 && (
        <section>
          <div className="flex items-center justify-between border-b border-rule pb-1.5 mb-4">
            <div className="flex items-center space-x-2 text-pencil text-xs font-mono uppercase tracking-wider">
              <History className="w-3.5 h-3.5" />
              <span>Jump Back In</span>
            </div>
            <span className="text-[11px] font-mono text-pencil">From your trail</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {historyTopics.map((item) => (
              <Link
                key={item.slug}
                to={`/t/${item.slug}`}
                className="p-3 border border-rule bg-paper hover:bg-margin hover:border-ink transition-colors flex flex-col justify-between rounded-xs group"
              >
                <div className="font-serif font-medium text-base text-ink group-hover:text-biro transition-colors line-clamp-2">
                  {item.title}
                </div>
                <div className="mt-2 flex items-center text-[11px] font-mono text-pencil">
                  <span>/t/{item.slug}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Two Column Layout: Recent Articles & Key Concepts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
        {/* Left 2 Cols: Recently Updated Topics */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-rule pb-1.5">
            <div className="flex items-center space-x-2 text-pencil text-xs font-mono uppercase tracking-wider">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Recent Entries</span>
            </div>
            <Link to="/recent" className="text-xs font-sans text-biro hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4 py-2">
              <div className="h-6 bg-margin rounded-xs w-2/3 animate-pulse"></div>
              <div className="h-4 bg-margin rounded-xs w-full animate-pulse"></div>
              <div className="h-6 bg-margin rounded-xs w-1/2 animate-pulse"></div>
            </div>
          ) : listTopics.length === 0 ? (
            <p className="text-pencil text-sm italic py-4">
              No additional topics yet. Use the editor to add new notes.
            </p>
          ) : (
            <div className="divide-y divide-rule">
              {listTopics.map((topic) => (
                <article key={topic.slug} className="py-4 first:pt-0 group">
                  <div className="flex items-baseline justify-between mb-1">
                    <Link
                      to={`/t/${topic.slug}`}
                      className="font-serif font-semibold text-lg sm:text-xl text-ink group-hover:text-biro transition-colors leading-snug"
                    >
                      {topic.title}
                    </Link>
                  </div>
                  {topic.summary && (
                    <p className="font-serif italic text-sm text-pencil line-clamp-2 leading-relaxed mb-2">
                      {topic.summary}
                    </p>
                  )}
                  {topic.tags && topic.tags.length > 0 && <TagChips tags={topic.tags} />}
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Key Topics, Tags & Navigation */}
        <div className="space-y-6">
          {/* Explore by Tag */}
          <section className="p-4 border border-rule bg-margin/20 rounded-xs">
            <div className="flex items-center space-x-2 text-pencil text-xs font-mono uppercase tracking-wider mb-3 pb-1 border-b border-rule">
              <Tag className="w-3.5 h-3.5" />
              <span>Explore by Topic</span>
            </div>

            {popularTags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {popularTags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/tag/${encodeURIComponent(tag)}`}
                    className="font-mono text-xs px-2 py-0.5 bg-paper border border-rule text-pencil hover:text-ink hover:border-ink transition-colors rounded-xs"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-pencil text-xs italic">Tags will populate as notes are tagged.</p>
            )}
          </section>

          {/* Wiki Index Guide */}
          <section className="p-4 border border-rule bg-paper rounded-xs space-y-3">
            <div className="flex items-center space-x-2 text-pencil text-xs font-mono uppercase tracking-wider pb-1 border-b border-rule">
              <Compass className="w-3.5 h-3.5" />
              <span>How To Navigate</span>
            </div>
            <ul className="text-xs text-pencil space-y-2 font-sans leading-relaxed">
              <li>
                <strong className="text-ink">Bi-directional links:</strong> Click any underlined
                topic to follow the trail.
              </li>
              <li>
                <strong className="text-ink">Quick search:</strong> Press{' '}
                <kbd className="font-mono border border-rule px-1 py-0.5">Ctrl K</kbd> or{' '}
                <kbd className="font-mono border border-rule px-1 py-0.5">/</kbd> from anywhere.
              </li>
              <li>
                <strong className="text-ink">Reading trail:</strong> The left rail records every step
                of your research path.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
