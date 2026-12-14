import { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTopic, useChildTopics } from '../hooks/useTopic';
import { useBacklinks } from '../hooks/useBacklinks';
import { useAuth } from '../hooks/useAuth';
import { TopicView } from '../components/TopicView';
import { TableOfContents } from '../components/TableOfContents';
import { BacklinksPanel } from '../components/BacklinksPanel';
import { TagChips } from '../components/TagChips';
import { useTrailManager } from '../components/Trail';
import { ReadMoreSection } from '../components/ReadMoreSection';

export default function TopicPage({ setRightMargin }: { setRightMargin: (node: React.ReactNode) => void }) {
  const { slug, parentSlug, childSlug } = useParams<{ slug?: string; parentSlug?: string; childSlug?: string }>();
  const activeSlug = childSlug || slug;
  const navigate = useNavigate();
  const { isOwner } = useAuth();
  const { data: topic, isLoading, error } = useTopic(activeSlug, parentSlug);
  const { data: childTopics = [] } = useChildTopics(topic?.slug);
  const { data: parentTopic } = useTopic(topic?.parentSlug || undefined);
  const { data: siblingTopics = [] } = useChildTopics(topic?.parentSlug || undefined);
  const { data: backlinks = [], isLoading: loadingBacklinks } = useBacklinks(activeSlug);
  const { recordStep } = useTrailManager();

  // Redirect flat /t/:slug to /t/:parentSlug/:slug if topic has a parent
  useEffect(() => {
    if (topic && topic.parentSlug && !parentSlug) {
      navigate(`/t/${topic.parentSlug}/${topic.slug}`, { replace: true });
    }
  }, [topic, parentSlug, navigate]);

  // Ensure window is scrolled to top immediately on slug change and once topic loads
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [activeSlug, topic?.slug]);

  // Record into Trail and Reading history
  useEffect(() => {
    if (topic && activeSlug) {
      recordStep(activeSlug, topic.title);

      try {
        const savedHistory = localStorage.getItem('neurolink_reading_history');
        const history = savedHistory ? JSON.parse(savedHistory) : [];
        const updatedHistory = [
          { slug: activeSlug, title: topic.title },
          ...history.filter((h: any) => h.slug !== activeSlug),
        ].slice(0, 10);
        localStorage.setItem('neurolink_reading_history', JSON.stringify(updatedHistory));
      } catch {}
    }
  }, [topic, activeSlug]);

  // Merge backlinks with parent & sibling topics for the LINKED FROM portlet
  const combinedBacklinks = (() => {
    const map = new Map<string, any>();
    for (const b of backlinks) map.set(b.slug, b);
    if (parentTopic && parentTopic.slug !== activeSlug) map.set(parentTopic.slug, parentTopic);
    for (const sib of siblingTopics) {
      if (sib.slug !== activeSlug && !map.has(sib.slug)) map.set(sib.slug, sib);
    }
    return Array.from(map.values());
  })();

  // Mount right margin elements (TOC + Backlinks + Owner Edit button)
  useEffect(() => {
    if (topic) {
      setRightMargin(
        <div className="flex flex-col space-y-4 font-sans pb-8">
          <TableOfContents headings={topic.headings || []} />
          <BacklinksPanel backlinks={combinedBacklinks} loading={loadingBacklinks} />
          {isOwner && (
            <div className="pt-2 border-t border-rule">
              <Link
                to={topic.parentSlug ? `/t/${topic.parentSlug}/${activeSlug}/edit` : `/t/${activeSlug}/edit`}
                className="text-xs underline text-biro hover:text-[#CC0000] block py-1"
              >
                Edit this topic
              </Link>
            </div>
          )}
        </div>
      );
    } else {
      setRightMargin(null);
    }
    return () => setRightMargin(null);
  }, [topic, combinedBacklinks.length, loadingBacklinks, isOwner, activeSlug, setRightMargin]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-margin rounded w-2/3"></div>
        <div className="h-5 bg-margin rounded w-full"></div>
        <div className="h-4 bg-margin rounded w-1/4"></div>
        <div className="space-y-3 pt-6">
          <div className="h-4 bg-margin rounded w-full"></div>
          <div className="h-4 bg-margin rounded w-5/6"></div>
          <div className="h-4 bg-margin rounded w-4/6"></div>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="py-12 font-sans">
        <h1 className="font-serif font-semibold text-2xl text-ink mb-3">Topic not found</h1>
        <p className="text-pencil text-sm mb-6">
          There is currently no note at this location (<code>/t/{slug}</code>).
        </p>
        {isOwner ? (
          <Link
            to={`/new?title=${encodeURIComponent(slug || '')}`}
            className="bg-ink text-paper text-sm px-4 py-2 hover:opacity-90 inline-block"
          >
            Create this topic
          </Link>
        ) : (
          <Link to="/" className="text-biro hover:underline text-sm">
            Return to Home
          </Link>
        )}
      </div>
    );
  }

  const updatedDateStr = topic.updatedAt?.toDate
    ? topic.updatedAt.toDate().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="border-b border-rule pb-4 mb-2">
        {topic.parentSlug && (
          <div className="mb-2 text-[11px] font-sans">
            <Link
              to={`/t/${topic.parentSlug}`}
              className="inline-flex items-center space-x-1 px-2 py-0.5 bg-[#E6ECF8] border border-[#99B3D6] text-biro hover:text-[#CC0000] font-semibold"
            >
              <span>Part of:</span>
              <span className="underline">{parentTopic?.title || topic.parentSlug}</span>
            </Link>
          </div>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-ink tracking-tight">
              {topic.title}
            </h1>
            {topic.topicType && topic.topicType !== 'note' && (
              <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-2 py-0.5 bg-margin border border-rule text-pencil rounded-xs">
                {topic.topicType === 'comparison'
                  ? 'Comparison'
                  : topic.topicType === 'review'
                  ? 'Review'
                  : topic.topicType === 'challenge'
                  ? 'Design Challenge'
                  : 'Technical Blog'}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3 text-xs text-pencil font-sans">
            {updatedDateStr && <span>Updated {updatedDateStr}</span>}
            {topic.contentText && (
              <>
                <span>•</span>
                <span>
                  {Math.max(1, Math.ceil(topic.contentText.split(/\s+/).filter(Boolean).length / 200))} min read
                </span>
              </>
            )}
            {isOwner && (
              <>
                <span>•</span>
                <Link
                  to={topic.parentSlug ? `/t/${topic.parentSlug}/${activeSlug}/edit` : `/t/${activeSlug}/edit`}
                  className="text-biro hover:underline"
                >
                  Edit
                </Link>
              </>
            )}
          </div>
        </div>

        {topic.summary && (
          <div className="bg-[#F5F8FD] dark:bg-margin border border-[#C5D5EC] dark:border-rule p-3 mt-2 mb-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#003399] dark:text-biro mb-1">
              At a Glance
            </div>
            <p className="font-sans text-ink text-xs sm:text-[13px] leading-relaxed">
              {topic.summary}
            </p>
          </div>
        )}

        <TagChips tags={topic.tags || []} />
      </header>

      {/* Mobile disclosures (<1100px) */}
      <div className="lg:hidden space-y-4 font-sans text-xs border border-rule p-3 bg-margin">
        {topic.headings && topic.headings.length > 0 && (
          <details className="cursor-pointer">
            <summary className="font-semibold text-ink uppercase tracking-wider mb-2">
              On this page
            </summary>
            <div className="pl-2 pt-2 border-l border-rule space-y-1">
              {topic.headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className={`block text-pencil hover:text-ink ${h.level === 3 ? 'pl-3' : ''}`}
                >
                  {h.text}
                </a>
              ))}
            </div>
          </details>
        )}

        <details className="cursor-pointer">
          <summary className="font-semibold text-ink uppercase tracking-wider mb-2">
            Linked from ({backlinks.length})
          </summary>
          <div className="pl-2 pt-2 border-l border-rule space-y-1">
            {backlinks.length === 0 ? (
              <p className="text-pencil italic">No topics link here yet.</p>
            ) : (
              backlinks.map((b) => (
                <Link
                  key={b.slug}
                  to={`/t/${b.slug}`}
                  className="block text-pencil hover:text-ink truncate"
                >
                  {b.title}
                </Link>
              ))
            )}
          </div>
        </details>
      </div>

      {/* Main Rich Text Content */}
      <TopicView
        contentJson={topic.content}
        onLinkFollow={(linkSlug, linkTitle) => {
          recordStep(linkSlug, linkTitle);
        }}
      />

      {/* Parent Hub Section: Subtopics in [Parent Topic] */}
      {childTopics.length > 0 && (
        <section className="mt-8 border border-[#99B3D6] bg-paper">
          <div className="bg-[#336699] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider">
            Subtopics in {topic.title} ({childTopics.length})
          </div>
          <div className="divide-y divide-rule">
            {childTopics.map((child, idx) => {
              const readMins = Math.max(1, Math.ceil((child.contentText || '').split(/\s+/).filter(Boolean).length / 200));
              return (
                <div key={child.slug} className="p-3 hover:bg-[#F5F8FD] dark:hover:bg-margin/30 flex items-baseline justify-between gap-3">
                  <div className="space-y-0.5">
                    <Link
                      to={`/t/${topic.slug}/${child.slug}`}
                      className="font-bold text-[13px] underline text-biro hover:text-[#CC0000]"
                    >
                      {child.orderIndex ?? idx + 1}. {child.title}
                    </Link>
                    {child.summary && (
                      <p className="text-[11px] text-pencil leading-snug">{child.summary}</p>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-pencil shrink-0">{readMins} min read</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Previous / Next Sibling Navigation for Subtopics */}
      {topic.parentSlug && siblingTopics.length > 1 && (() => {
        const currentIndex = siblingTopics.findIndex((s) => s.slug === topic.slug);
        const prevSib = currentIndex > 0 ? siblingTopics[currentIndex - 1] : null;
        const nextSib = currentIndex >= 0 && currentIndex < siblingTopics.length - 1 ? siblingTopics[currentIndex + 1] : null;
        if (!prevSib && !nextSib) return null;
        return (
          <nav className="mt-6 pt-3 border-t border-rule flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              {prevSib && (
                <Link
                  to={`/t/${topic.parentSlug}/${prevSib.slug}`}
                  className="underline text-biro hover:text-[#CC0000] font-semibold"
                >
                  &larr; Previous: {prevSib.title}
                </Link>
              )}
            </div>
            <div>
              {nextSib && (
                <Link
                  to={`/t/${topic.parentSlug}/${nextSib.slug}`}
                  className="underline text-biro hover:text-[#CC0000] font-semibold"
                >
                  Next: {nextSib.title} &rarr;
                </Link>
              )}
            </div>
          </nav>
        );
      })()}

      {/* Intelligent Read Next / Related Topics based on tags and interlinking */}
      <ReadMoreSection
        currentSlug={topic.slug}
        tags={topic.tags || []}
        outgoingLinks={topic.outgoingLinks || []}
      />
    </div>
  );
}
