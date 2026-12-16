import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  BookOpen,
  Clock,
  Shuffle,
  PlusCircle,
  User,
  LogOut,
  LogIn,
  Sliders,
  Bookmark,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { TrailRail, MobileTrail, useTrailManager } from './Trail';
import { getAllIndexedTopics, getAllIndexedDocs } from '../lib/searchIndex';
import { AppearanceSidebar } from './AppearanceSidebar';
import { FreeTranslator } from './FreeTranslator';
import { NeurolinkLogo } from './NeurolinkLogo';
import { ReadingProgressBar } from './ReadingProgressBar';
import { useAppearance } from '../context/AppearanceContext';

interface LayoutProps {
  children: React.ReactNode;
  rightMargin?: React.ReactNode;
  onOpenSearch: () => void;
  onOpenNotice?: () => void;
}

export function Layout({ children, rightMargin, onOpenSearch, onOpenNotice }: LayoutProps) {
  const { user, isOwner, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { trail, clearTrail } = useTrailManager();
  const { contentWidth } = useAppearance();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAppearance, setShowAppearance] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  const currentSlugMatch = location.pathname.match(/^\/t\/([^\/]+)/);
  const currentSlug = currentSlugMatch ? currentSlugMatch[1] : undefined;
  const isEditing = location.pathname.endsWith('/edit') || location.pathname === '/new';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleRandomTopic = () => {
    const topics = getAllIndexedTopics();
    if (topics.length > 0) {
      const random = topics[Math.floor(Math.random() * topics.length)];
      navigate(`/t/${random.slug}`);
    } else {
      navigate('/topics');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onOpenSearch();
    } else {
      onOpenSearch();
    }
  };

  // Render clean, distraction-free login / student access / donate screen with subtle SVG background
  if (location.pathname === '/login' || location.pathname === '/student-access' || location.pathname === '/donate') {
    return (
      <div className="relative min-h-screen bg-[#F5F8FD] dark:bg-paper text-ink flex flex-col justify-center px-4 py-8 font-sans overflow-hidden">
        {/* Subtle SVG Neural Grid Background */}
        <svg
          className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.18] dark:opacity-[0.1]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="neurolink-grid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#99B3D6" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.5" fill="#003399" />
              <circle cx="64" cy="0" r="2.5" fill="#003399" />
              <circle cx="0" cy="64" r="2.5" fill="#003399" />
              <line x1="0" y1="0" x2="64" y2="64" stroke="#99B3D6" strokeWidth="0.6" strokeDasharray="3 3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neurolink-grid)" />
        </svg>
        <div className="relative z-10 w-full">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      <ReadingProgressBar />

      {/* 1. Classic Yahoo! 1998-2003 Portal Masthead */}
      <header className="border-b border-rule bg-paper sticky top-0 z-40 text-xs">
        {/* Top Utility Strip (hidden on very small mobile; accessible via hamburger drawer) */}
        <div className="hidden sm:block bg-margin/70 border-b border-rule px-4 py-1 text-[11px]">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center space-x-2 text-biro">
              <Link to="/" className="underline hover:text-[#CC0000]">Main Page</Link>
              <span className="text-pencil">|</span>
              <Link to="/all" className="underline hover:text-[#CC0000]">All Articles (A-Z)</Link>
              <span className="text-pencil">|</span>
              <Link to="/seminars" className="underline hover:text-[#CC0000]">Seminars</Link>
              <span className="text-pencil">|</span>
              <Link to="/papers" className="underline hover:text-[#CC0000]">Papers</Link>
              <span className="text-pencil">|</span>
              <Link to="/contribute" className="underline hover:text-[#CC0000]">Contribute</Link>
              <span className="text-pencil">|</span>
              <Link to="/donate" className="underline hover:text-[#CC0000]">Donate</Link>
              {isOwner && (
                <>
                  <span className="text-pencil">|</span>
                  <Link to="/new" className="underline font-bold text-[#CC0000]">
                    + Create Article
                  </Link>
                </>
              )}
            </div>

            <div className="flex items-center space-x-2.5 text-[11px]">
              {onOpenNotice && (
                <>
                  <button
                    type="button"
                    onClick={onOpenNotice}
                    className="underline font-bold text-[#CC0000] hover:text-[#0000CC]"
                  >
                    [Notices (2)]
                  </button>
                  <span className="text-pencil">|</span>
                </>
              )}
              <FreeTranslator />
              <span className="text-pencil">|</span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAppearance((prev) => !prev)}
                  className="underline text-biro hover:text-[#CC0000] flex items-center space-x-1"
                >
                  <Sliders className="w-3 h-3" />
                  <span>Appearance</span>
                </button>
                {showAppearance && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowAppearance(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-1 w-56 bg-paper border border-rule shadow-md p-3 z-50">
                      <AppearanceSidebar onHide={() => setShowAppearance(false)} />
                    </div>
                  </>
                )}
              </div>
              <span className="text-pencil">|</span>
              {user ? (
                <div className="flex items-center space-x-1.5">
                  <Link to="/profile" className="underline text-biro hover:text-[#CC0000] font-semibold">
                    {user.email?.split('@')[0]}
                  </Link>
                  {isOwner && <span className="text-[10px] text-pencil">[Owner]</span>}
                  <span className="text-pencil">|</span>
                  <button type="button" onClick={() => signOut()} className="underline text-pencil hover:text-[#CC0000]">
                    Log out
                  </button>
                </div>
              ) : (
                <Link to="/login" className="underline text-biro hover:text-[#CC0000]">
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Main Logo & Framed Search Box Row */}
        <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1 text-biro border border-rule bg-margin"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link to="/" className="flex items-center space-x-2 group">
              <NeurolinkLogo className="w-7 h-7 text-[#CC0000]" size={28} />
              <div className="flex items-baseline space-x-1.5">
                <span className="font-serif font-black text-xl sm:text-2xl text-[#CC0000] tracking-tight leading-none">
                  NEUROLINK
                  <span className="inline-block transform rotate-[8deg] ml-0.5">!</span>
                </span>
                <span className="hidden sm:inline text-[10px] font-bold text-[#003399] dark:text-biro border border-rule bg-margin px-1.5 py-0.5 uppercase tracking-wider">
                  Tech Directory &amp; Wiki
                </span>
              </div>
            </Link>
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            className="sm:hidden p-1.5 text-biro border border-rule bg-margin flex items-center space-x-1 text-xs font-bold"
            aria-label="Search Neurolink"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>

          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-xl hidden sm:flex items-center space-x-2 bg-[#F2F5FA] dark:bg-margin border border-rule p-1.5"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onClick={onOpenSearch}
              placeholder="Search Neurolink..."
              className="flex-1 bg-paper border border-rule px-2.5 py-1 text-xs text-ink placeholder:text-pencil focus:outline-none focus:border-biro"
            />
            <button
              type="button"
              onClick={onOpenSearch}
              className="px-3 py-1 bg-[#E6ECF8] dark:bg-paper border border-rule text-ink font-bold text-xs hover:bg-margin active:translate-y-px"
            >
              Search
            </button>
            <span className="text-[10px] font-mono text-pencil px-1 select-none">Ctrl+K</span>
            <Link to="/topics" className="text-[11px] underline text-biro hover:text-[#CC0000] whitespace-nowrap pr-1">
              All Articles (A-Z)
            </Link>
          </form>
        </div>

        {/* Classic Directory Breadcrumb Bar */}
        <div className="bg-[#E8EEF7] dark:bg-margin border-t border-rule px-4 py-1 text-[11px] text-pencil">
          <div className="max-w-[1440px] mx-auto flex items-center space-x-1.5">
            <Link to="/" className="underline text-biro hover:text-[#CC0000]">Directory</Link>
            <span>&gt;</span>
            {location.pathname === '/' ? (
              <span className="font-semibold text-ink">Home Portal</span>
            ) : isEditing ? (
              <>
                <Link to="/topics" className="underline text-biro hover:text-[#CC0000]">Articles</Link>
                <span>&gt;</span>
                <span className="font-semibold text-ink">Editor</span>
              </>
            ) : location.pathname.startsWith('/t/') ? (
              (() => {
                const parts = location.pathname
                  .replace(/^\/t\//, '')
                  .replace(/\/edit$/, '')
                  .split('/')
                  .filter(Boolean);
                const leafSlug = parts[parts.length - 1] || currentSlug || '';
                const allDocs = getAllIndexedDocs();
                const docMap = new Map(allDocs.map((d) => [d.slug, d]));

                // Walk up parentSlug chain to build full ancestor tree
                const chain: Array<{ slug: string; title: string; parentSlug?: string | null }> = [];
                const visited = new Set<string>();
                let currSlug: string | null | undefined = leafSlug;
                let depth = 0;

                while (currSlug && !visited.has(currSlug) && depth < 10) {
                  visited.add(currSlug);
                  const doc = docMap.get(currSlug);
                  if (doc) {
                    const effectiveParent: string | null =
                      doc.parentSlug || (parts.length >= 2 && currSlug === leafSlug ? parts[0] : null);
                    chain.unshift({ slug: doc.slug, title: doc.title, parentSlug: effectiveParent });
                    currSlug = effectiveParent;
                  } else {
                    const fallbackParent: string | null =
                      parts.length >= 2 && currSlug === leafSlug ? parts[0] : null;
                    chain.unshift({
                      slug: currSlug,
                      title: currSlug.replace(/-/g, ' '),
                      parentSlug: fallbackParent,
                    });
                    currSlug = fallbackParent;
                  }
                  depth++;
                }

                // Render clean, distraction-free login / student access / donate screen with subtle SVG background
  if (location.pathname === '/login' || location.pathname === '/student-access' || location.pathname === '/donate') {
    return (
      <div className="relative min-h-screen bg-[#F5F8FD] dark:bg-paper text-ink flex flex-col justify-center px-4 py-8 font-sans overflow-hidden">
        {/* Subtle SVG Neural Grid Background */}
        <svg
          className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.18] dark:opacity-[0.1]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="neurolink-grid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#99B3D6" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.5" fill="#003399" />
              <circle cx="64" cy="0" r="2.5" fill="#003399" />
              <circle cx="0" cy="64" r="2.5" fill="#003399" />
              <line x1="0" y1="0" x2="64" y2="64" stroke="#99B3D6" strokeWidth="0.6" strokeDasharray="3 3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neurolink-grid)" />
        </svg>
        <div className="relative z-10 w-full">{children}</div>
      </div>
    );
  }

  return (
                  <>
                    <Link to="/topics" className="underline text-biro hover:text-[#CC0000]">Articles</Link>
                    {chain.map((item, idx) => {
                      const isLast = idx === chain.length - 1;
                      const href = item.parentSlug ? `/t/${item.parentSlug}/${item.slug}` : `/t/${item.slug}`;
                      // Render clean, distraction-free login / student access / donate screen with subtle SVG background
  if (location.pathname === '/login' || location.pathname === '/student-access' || location.pathname === '/donate') {
    return (
      <div className="relative min-h-screen bg-[#F5F8FD] dark:bg-paper text-ink flex flex-col justify-center px-4 py-8 font-sans overflow-hidden">
        {/* Subtle SVG Neural Grid Background */}
        <svg
          className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.18] dark:opacity-[0.1]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="neurolink-grid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#99B3D6" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.5" fill="#003399" />
              <circle cx="64" cy="0" r="2.5" fill="#003399" />
              <circle cx="0" cy="64" r="2.5" fill="#003399" />
              <line x1="0" y1="0" x2="64" y2="64" stroke="#99B3D6" strokeWidth="0.6" strokeDasharray="3 3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neurolink-grid)" />
        </svg>
        <div className="relative z-10 w-full">{children}</div>
      </div>
    );
  }

  return (
                        <React.Fragment key={item.slug}>
                          <span>&gt;</span>
                          {isLast ? (
                            <span className="font-semibold text-ink capitalize">{item.title}</span>
                          ) : (
                            <Link to={href} className="underline text-biro hover:text-[#CC0000] capitalize">
                              {item.title}
                            </Link>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </>
                );
              })()
            ) : (
              <span className="font-semibold text-ink capitalize">{location.pathname.replace('/', '')}</span>
            )}
          </div>
        </div>

        {/* Classic Pale-Yellow Bulletin Notice Strip */}
        <div className="bg-[#FFFFCC] border-t border-[#CC9900] px-4 py-1 text-[11px] text-[#111111]">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#CC0000]">[BULLETIN]</strong> Winter Colloquium 1999/2026 Proceedings Now Indexed &bull; Submit your systems engineering monographs via the{' '}
              <Link to="/contribute" className="underline text-[#0000CC] hover:text-[#CC0000]">
                Contribute Portal
              </Link>.
            </span>
            {onOpenNotice && (
              <button
                type="button"
                onClick={onOpenNotice}
                className="underline font-bold text-[#0000CC] hover:text-[#CC0000] shrink-0"
              >
                [Read Notice]
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer (Left) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-4/5 max-w-[280px] bg-paper border-r border-rule h-full flex flex-col p-5 shadow-xl z-10 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-rule mb-4">
              <span className="font-serif font-bold text-lg text-ink">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-pencil hover:text-ink border border-rule rounded-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex flex-col space-y-1.5 text-xs">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-pencil hover:text-ink py-1.5 px-2 hover:bg-margin rounded-xs"
              >
                <BookOpen className="w-4 h-4 text-pencil" />
                <span>Main Page</span>
              </Link>
              <Link
                to="/topics"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-pencil hover:text-ink py-1.5 px-2 hover:bg-margin rounded-xs"
              >
                <BookOpen className="w-4 h-4 text-pencil" />
                <span>All topics (A–Z)</span>
              </Link>
              <Link
                to="/recent"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 text-pencil hover:text-ink py-1.5 px-2 hover:bg-margin rounded-xs"
              >
                <Clock className="w-4 h-4 text-pencil" />
                <span>Recent changes</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleRandomTopic();
                }}
                className="w-full text-left flex items-center space-x-2 text-pencil hover:text-ink py-1.5 px-2 hover:bg-margin rounded-xs"
              >
                <Shuffle className="w-4 h-4 text-pencil" />
                <span>Random article</span>
              </button>
              {isOwner && (
                <Link
                  to="/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 text-biro font-medium py-1.5 px-2 hover:bg-margin rounded-xs"
                >
                  <PlusCircle className="w-4 h-4 text-biro" />
                  <span>Create article</span>
                </Link>
              )}
            </nav>

            {/* Mobile Trail */}
            <div className="flex-1 mt-6 pt-4 border-t border-rule">
              <div className="text-[10px] font-mono uppercase tracking-wider text-pencil mb-2">
                Reading Trail
              </div>
              <TrailRail currentSlug={currentSlug} trail={trail} onClear={clearTrail} />
            </div>

            {/* Mobile Appearance */}
            <div className="mt-4 pt-4 border-t border-rule">
              <AppearanceSidebar />
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Trail Strip */}
      <div className="md:hidden">
        <MobileTrail currentSlug={currentSlug} trail={trail} />
      </div>

      {/* 2. Main Classic Yahoo! 3-Column Portal Grid */}
      <div className="flex-1 flex w-full max-w-[1440px] mx-auto px-2 sm:px-4 py-4 gap-4 items-start">
        {/* Left Column: Directory & Reading Trail Portlets (Sticky) */}
        <aside className="hidden md:flex flex-col w-[200px] shrink-0 space-y-4 text-xs sticky top-[154px] max-h-[calc(100vh-166px)] overflow-y-auto">
          {/* Module 1: DIRECTORY */}
          <div className="border border-rule bg-paper">
            <div className="bg-[#336699] text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
              Directory
            </div>
            <nav className="p-2 flex flex-col space-y-1.5 text-[12px]">
              <Link to="/" className="underline text-biro hover:text-[#CC0000]">
                • Main Page
              </Link>
              <Link to="/all" className="underline text-biro hover:text-[#CC0000]">
                • All articles (A–Z)
              </Link>
              <Link to="/seminars" className="underline text-biro hover:text-[#CC0000] flex items-center justify-between">
                <span>• Seminars &amp; Colloquia</span>
                <span className="bg-[#FFFFCC] border border-[#CC9900] text-[#CC0000] font-bold text-[9px] px-1 no-underline">
                  NEW!
                </span>
              </Link>
              <Link to="/papers" className="underline text-biro hover:text-[#CC0000]">
                • Research Papers &amp; RFCs
              </Link>
              <Link to="/contribute" className="underline text-biro hover:text-[#CC0000]">
                • Contribute a Note / Paper
              </Link>
              <Link to="/donate" className="underline text-biro hover:text-[#CC0000]">
                • Support &amp; Donate
              </Link>
              <button
                type="button"
                onClick={handleRandomTopic}
                className="text-left underline text-biro hover:text-[#CC0000]"
              >
                • Random article
              </button>
              {isOwner && (
                <Link to="/new" className="underline font-bold text-[#CC0000]">
                  • Create article
                </Link>
              )}
            </nav>
          </div>

          {/* Module 2: READING TRAIL */}
          <div className="border border-rule bg-paper">
            <div className="bg-[#DCE4F5] dark:bg-margin text-[#003399] dark:text-ink border-b border-rule px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
              Reading Trail
            </div>
            <div className="p-2">
              <TrailRail currentSlug={currentSlug} trail={trail} onClear={clearTrail} />
            </div>
            <div className="px-2.5 py-1.5 border-t border-rule bg-margin/40 text-[11px] text-pencil">
              {isOwner ? (
                <Link to="/profile" className="flex items-center space-x-1.5 text-biro underline hover:text-[#CC0000]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Owner session</span>
                </Link>
              ) : (
                <span className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-pencil/40 shrink-0" />
                  <span>Public reader</span>
                </span>
              )}
            </div>
          </div>
        </aside>

        {/* Center Reading / Article Viewport */}
        <main className="flex-1 min-w-0">
          <div className="w-full">
            {/* Classic Physical Folder Tabs */}
            <div className="flex items-end justify-between border-b border-rule text-xs select-none px-1">
              <div className="flex items-end space-x-1">
                <span className="px-3 py-1.5 bg-paper border-t border-l border-r border-rule font-bold text-ink -mb-[1px]">
                  {location.pathname === '/'
                    ? 'Main Page'
                    : isEditing
                    ? 'Editor'
                    : location.pathname.startsWith('/profile')
                    ? 'Dashboard'
                    : 'Article'}
                </span>
                <span className="px-3 py-1 bg-[#E6ECF8] dark:bg-margin border-t border-l border-r border-rule text-pencil opacity-70 cursor-not-allowed">
                  Talk
                </span>
              </div>

              <div className="flex items-center space-x-3 pb-1 text-[11px]">
                <span className="font-bold text-ink">Read</span>
                {currentSlug && isOwner && !isEditing && (
                  <Link
                    to={`${location.pathname.replace(/\/$/, '')}/edit`}
                    className="underline text-biro hover:text-[#CC0000]"
                  >
                    Edit
                  </Link>
                )}
                <Link to="/recent" className="underline text-biro hover:text-[#CC0000]">
                  View history
                </Link>
                <Bookmark className="w-3.5 h-3.5 text-pencil cursor-pointer hover:text-ink" />
              </div>
            </div>

            <div className="border-l border-r border-b border-rule bg-paper p-4 sm:p-6">
              {children}
            </div>
          </div>
        </main>

        {/* Right Margin: Contents & Linked From Portlets (Sticky) */}
        {rightMargin ? (
          <aside className="hidden lg:block w-[230px] shrink-0 space-y-4 sticky top-[154px] max-h-[calc(100vh-166px)] overflow-y-auto">
            {rightMargin}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
