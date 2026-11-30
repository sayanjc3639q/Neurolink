import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, Tag } from 'lucide-react';
import { SearchIndexDoc } from '../lib/types';
import { getRecommendedTopics } from '../lib/searchIndex';

interface ReadMoreSectionProps {
  currentSlug: string;
  tags?: string[];
  outgoingLinks?: string[];
}

export function ReadMoreSection({ currentSlug, tags = [], outgoingLinks = [] }: ReadMoreSectionProps) {
  const recommendations: SearchIndexDoc[] = getRecommendedTopics(currentSlug, tags, outgoingLinks, 4);

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 pt-8 border-t border-rule font-sans">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Compass className="w-4 h-4 text-biro" />
          <h3 className="font-serif font-bold text-lg text-ink">Read Next</h3>
        </div>
        <span className="text-xs text-pencil">Recommended for you</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {recommendations.map((topic) => {
          // Check for shared tags
          const currentTagSet = new Set(tags.map((t) => t.toLowerCase()));
          const sharedTags = (topic.tags || []).filter((t) => currentTagSet.has(t.toLowerCase()));

          return (
            <Link
              key={topic.slug}
              to={`/t/${topic.slug}`}
              className="group p-4 bg-paper hover:bg-margin/60 border border-rule hover:border-pencil transition-all duration-150 rounded-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h4 className="font-serif font-semibold text-base text-ink group-hover:text-biro transition-colors leading-snug">
                    {topic.title}
                  </h4>
                  <ArrowRight className="w-4 h-4 text-pencil group-hover:text-biro group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                </div>

                {topic.summary ? (
                  <p className="text-xs text-pencil line-clamp-2 leading-relaxed mb-3">
                    {topic.summary}
                  </p>
                ) : (
                  <p className="text-xs text-pencil italic mb-3">
                    Explore this related study topic in Neurolink.
                  </p>
                )}
              </div>

              {/* Tags & Badges */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-rule/50 mt-auto text-[11px]">
                {sharedTags.length > 0 ? (
                  sharedTags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-margin border border-rule text-biro font-medium rounded-xs flex items-center gap-1"
                    >
                      <Tag className="w-2.5 h-2.5" />
                      <span>{tag}</span>
                    </span>
                  ))
                ) : topic.tags && topic.tags.length > 0 ? (
                  topic.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 bg-margin text-pencil rounded-xs"
                    >
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-pencil text-[10px] flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    <span>Article</span>
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
