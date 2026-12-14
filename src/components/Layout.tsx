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
import { getAllIndexedTopics } from '../lib/searchIndex';
import { AppearanceSidebar } from './AppearanceSidebar';
import { FreeTranslator } from './FreeTranslator';
import { NeurolinkLogo } from './NeurolinkLogo';
import { ReadingProgressBar } from './ReadingProgressBar';
import { useAppearance } from '../context/AppearanceContext';

interface LayoutProps {
  children: React.ReactNode;
  rightMargin?: React.ReactNode;
  onOpenSearch: () => void;
}

export function Layout({ children, rightMargin, onOpenSearch }: LayoutProps) {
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

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      <ReadingProgressBar />

      {/* 1. Yahoo Era Top Portal Header Bar - Fixed 52px height */}
      <header className="h-[52px] border-b-2 border-biro bg-paper px-4 lg:px-6 sticky top-0 z-40 flex items-center justify-between text-xs shadow-2xs">
        {/* Left Section: Menu Toggle + Yahoo-style Blue Logo & Wordmark */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-1.5 text-biro hover:bg-margin border border-rule rounded-xs"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <Link to="/" className="flex items-center space-x-2.5 group">
            <NeurolinkLogo className="w-8 h-8 text-biro group-hover:opacity-85 transition-opacity" size={32} />
            <div className="flex flex-col leading-none">
              <span className="font-serif font-extrabold text-lg text-biro tracking-tight">
                NEUROLINK!
              </span>
              <span className="text-[9px] font-sans font-semibold text-pencil tracking-wider uppercase">
                Tech Directory &amp; Wiki
              </span>
            </div>
          </Link>
        </div>

        {/* Center Section: Wikipedia Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 max-w-lg mx-4 hidden sm:flex items-center"
        >
          <div className="relative w-full flex items-center">
            <Search className="w-3.5 h-3.5 absolute left-3 text-pencil pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onClick={onOpenSearch}
              placeholder="Search Neurolink..."
              className="w-full bg-paper border border-rule hover:border-pencil focus:border-biro pl-9 pr-16 py-1.5 text-[13px] text-ink placeholder:text-pencil rounded-xs focus:outline-none transition-colors"
            />
            <kbd className="absolute right-2 px-1.5 py-0.5 bg-margin border border-rule text-pencil text-[10px] font-mono rounded-xs pointer-events-none select-none">
              Ctrl+K
            </kbd>
          </div>
        </form>

        {/* Right Section: Free Translation, Appearance toggle & User Auth */}
        <div className="flex items-center space-x-3 text-[13px]">
          {/* Free Web Translator */}
          <FreeTranslator />

          {/* Appearance Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAppearance((prev) => !prev)}
              className={`flex items-center space-x-1 px-2 py-1 rounded-xs border transition-colors ${
                showAppearance
                  ? 'bg-margin border-rule text-ink font-medium'
                  : 'border-transparent text-pencil hover:text-ink hover:bg-margin'
              }`}
              title="Toggle Appearance settings"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Appearance</span>
            </button>

            {/* Appearance Popover Menu */}
            {showAppearance && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowAppearance(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-2 w-56 bg-paper border border-rule shadow-lg rounded-xs p-4 z-50 animate-in fade-in duration-100">
                  <AppearanceSidebar onHide={() => setShowAppearance(false)} />
                </div>
              </>
            )}
          </div>

          {/* User Account / Sign In */}
          {user ? (
            <div className="flex items-center space-x-2">
              <Link
                to="/profile"
                className="flex items-center space-x-1 text-biro hover:underline font-medium"
              >
                <User className="w-3 h-3" />
                <span className="hidden md:inline">{user.email?.split('@')[0]}</span>
              </Link>
              <span className="text-pencil select-none">|</span>
              <button
                type="button"
                onClick={() => signOut()}
                className="text-pencil hover:text-ink"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login" className="text-biro hover:underline font-medium">
                Log in
              </Link>
            </div>
          )}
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

      {/* 2. Main Wikipedia 3-Column Grid */}
      <div className="flex-1 flex w-full mx-auto justify-between">
        {/* Left Yahoo-Era Directory Navigation Sidebar */}
        <aside className="hidden md:flex flex-col w-[220px] shrink-0 border-r border-rule bg-margin/40 min-h-[calc(100vh-52px)] p-3 sticky top-[52px] h-[calc(100vh-52px)] overflow-y-auto text-xs">
          <div className="bg-biro text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-t-xs mb-2">
            Directory
          </div>
          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              className={`flex items-center space-x-2 py-1 px-1.5 rounded-xs transition-colors ${
                location.pathname === '/' ? 'text-ink font-semibold bg-margin' : 'text-pencil hover:text-ink hover:bg-margin/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Main Page</span>
            </Link>
            <Link
              to="/topics"
              className={`flex items-center space-x-2 py-1 px-1.5 rounded-xs transition-colors ${
                location.pathname === '/topics' ? 'text-ink font-semibold bg-margin' : 'text-pencil hover:text-ink hover:bg-margin/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>All articles (A–Z)</span>
            </Link>
            <Link
              to="/recent"
              className={`flex items-center space-x-2 py-1 px-1.5 rounded-xs transition-colors ${
                location.pathname === '/recent' ? 'text-ink font-semibold bg-margin' : 'text-pencil hover:text-ink hover:bg-margin/50'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Recent changes</span>
            </Link>
            <button
              type="button"
              onClick={handleRandomTopic}
              className="w-full text-left flex items-center space-x-2 py-1 px-1.5 text-pencil hover:text-ink hover:bg-margin/50 rounded-xs transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span>Random article</span>
            </button>
            {isOwner && (
              <Link
                to="/new"
                className={`flex items-center space-x-2 py-1 px-1.5 rounded-xs transition-colors ${
                  location.pathname === '/new' ? 'text-biro font-semibold bg-margin' : 'text-biro hover:underline'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                <span>+ Create article</span>
              </Link>
            )}
          </nav>

          {/* Reading Trail */}
          <div className="flex-1 mt-6 pt-4 border-t border-rule">
            <div className="text-[10px] font-mono uppercase tracking-wider text-pencil mb-2">
              Reading Trail
            </div>
            <TrailRail currentSlug={currentSlug} trail={trail} onClear={clearTrail} />
          </div>

          {/* Left Footer Info */}
          <div className="pt-3 border-t border-rule mt-auto text-[11px] text-pencil">
            {isOwner ? (
              <Link to="/profile" className="flex items-center space-x-2 text-biro hover:underline py-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="font-medium">Owner session</span>
              </Link>
            ) : (
              <span className="flex items-center space-x-2 py-1">
                <span className="w-2 h-2 rounded-full bg-pencil/40 shrink-0" />
                <span>Public reader mode</span>
              </span>
            )}
          </div>
        </aside>

        {/* Center Reading / Article Viewport */}
        <main className="flex-1 min-w-0 px-6 sm:px-10 py-6 md:py-8 flex justify-start">
          <div
            className={`w-full transition-all duration-150 ${
              contentWidth === 'wide' ? 'max-w-6xl' : 'max-w-4xl'
            }`}
          >
            {/* Wikipedia Article Action Tabs Header (Article / Talk / Read / Edit / History) */}
            <div className="flex items-center justify-between border-b border-rule mb-6 text-xs font-sans pb-1 select-none">
              <div className="flex items-center space-x-4">
                <span className="font-semibold text-ink border-b-2 border-biro pb-1.5 -mb-[5px]">
                  {location.pathname === '/'
                    ? 'Main Page'
                    : isEditing
                    ? 'Editor'
                    : location.pathname.startsWith('/profile')
                    ? 'Dashboard'
                    : 'Article'}
                </span>
                <span className="text-pencil cursor-not-allowed hover:text-pencil opacity-60">
                  Talk
                </span>
              </div>

              <div className="flex items-center space-x-4">
                <span className="text-ink font-medium">Read</span>
                {currentSlug && isOwner && !isEditing && (
                  <Link
                    to={`/t/${currentSlug}/edit`}
                    className="text-biro hover:underline"
                  >
                    Edit
                  </Link>
                )}
                <Link to="/recent" className="text-pencil hover:text-ink">
                  View history
                </Link>
                <Bookmark className="w-3.5 h-3.5 text-pencil cursor-pointer hover:text-ink" />
              </div>
            </div>

            {children}
          </div>
        </main>

        {/* Right Margin: Table of Contents, Backlinks, or Prompt Library */}
        {rightMargin ? (
          <aside className="hidden lg:block w-[290px] shrink-0 border-l border-rule bg-paper min-h-[calc(100vh-52px)] p-4 sticky top-[52px] h-[calc(100vh-52px)] overflow-y-auto">
            {rightMargin}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
