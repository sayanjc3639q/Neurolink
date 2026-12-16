import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, Award, Calendar, PlusCircle, Archive, Trash2, RotateCcw, ExternalLink } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  getUserPublications,
  getAllWriters,
  grantWriterAccess,
  revokeWriterAccess,
  getAllTopicsAdmin,
  toggleArchiveTopic,
  deleteTopic,
  deleteAllTopics,
  getStudentRequests,
  deleteStudentRequest,
} from '../lib/topicsApi';
import { Topic, WriterRecord, StudentRequest } from '../lib/types';
import { ContributionGraph } from '../components/ContributionGraph';

export default function Profile() {
  const { user, isAdmin, canEdit, signOut, loading: authLoading } = useAuth();
  const [publications, setPublications] = useState<Topic[]>([]);
  const [loadingPubs, setLoadingPubs] = useState(true);

  // Admin panel state
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  const [loadingAllTopics, setLoadingAllTopics] = useState(false);
  const [topicFilter, setTopicFilter] = useState<'all' | 'blog' | 'archived'>('all');
  const [writers, setWriters] = useState<WriterRecord[]>([]);
  const [loadingWriters, setLoadingWriters] = useState(false);
  const [studentRequests, setStudentRequests] = useState<StudentRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setLoadingPubs(true);
      getUserPublications(user.uid, user.email)
        .then((data) => setPublications(data))
        .catch((err) => console.warn('Could not load publications:', err))
        .finally(() => setLoadingPubs(false));
    }
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      setLoadingWriters(true);
      getAllWriters()
        .then((list) => setWriters(list))
        .catch((err) => console.warn('Could not load writers:', err))
        .finally(() => setLoadingWriters(false));

      setLoadingAllTopics(true);
      getAllTopicsAdmin()
        .then((list) => setAllTopics(list))
        .catch((err) => console.warn('Could not load all topics:', err))
        .finally(() => setLoadingAllTopics(false));

      setLoadingRequests(true);
      getStudentRequests()
        .then((reqs) => setStudentRequests(reqs))
        .catch((err) => console.warn('Could not load student requests:', err))
        .finally(() => setLoadingRequests(false));
    }
  }, [isAdmin]);

  const handleDeleteStudentRequest = async (id: string) => {
    try {
      await deleteStudentRequest(id);
      setStudentRequests((prev) => prev.filter((r) => r.id !== id));
      setActionSuccess('Student access request removed.');
    } catch (err: any) {
      setActionError(err.message || 'Failed to remove request.');
    }
  };

  const handleToggleArchive = async (slug: string, currentlyArchived: boolean) => {
    try {
      await toggleArchiveTopic(slug, !currentlyArchived);
      setAllTopics((prev) =>
        prev.map((t) => (t.slug === slug ? { ...t, isArchived: !currentlyArchived } : t))
      );
      setActionSuccess(`Topic "${slug}" ${!currentlyArchived ? 'archived' : 'unarchived'} successfully.`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to update archive status.');
    }
  };

  const handleDeleteTopicAdmin = async (slug: string, title: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}"? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteTopic(slug);
      setAllTopics((prev) => prev.filter((t) => t.slug !== slug));
      setPublications((prev) => prev.filter((t) => t.slug !== slug));
      setActionSuccess(`Topic "${title}" permanently deleted.`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete topic.');
    }
  };

  const handleDeleteAllTopicsAdmin = async () => {
    if (
      !window.confirm(
        `WARNING: This will permanently delete ALL ${allTopics.length} articles/blogs from the website. This cannot be undone. Continue?`
      )
    ) {
      return;
    }
    try {
      const count = await deleteAllTopics();
      setAllTopics([]);
      setPublications([]);
      setActionSuccess(`Successfully deleted all ${count} articles from the website.`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete all topics.');
    }
  };

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUid.trim() || !newEmail.trim()) {
      setActionError('Both User UID and Email are required.');
      return;
    }
    setActionError(null);
    setActionSuccess(null);
    try {
      await grantWriterAccess(newUid.trim(), newEmail.trim(), user?.uid || 'admin');
      setWriters((prev) => [
        ...prev.filter((w) => w.uid !== newUid.trim()),
        {
          uid: newUid.trim(),
          email: newEmail.trim(),
          addedAt: Date.now(),
          addedBy: user?.uid || 'admin',
        },
      ]);
      setNewUid('');
      setNewEmail('');
      setActionSuccess(`Writer access granted to ${newEmail.trim()}`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to grant writer access.');
    }
  };

  const handleRevokeAccess = async (uidToRevoke: string, emailToRevoke: string) => {
    if (!window.confirm(`Revoke writer access for ${emailToRevoke}?`)) return;
    try {
      await revokeWriterAccess(uidToRevoke);
      setWriters((prev) => prev.filter((w) => w.uid !== uidToRevoke));
      setActionSuccess(`Revoked writer access for ${emailToRevoke}`);
    } catch (err: any) {
      setActionError(err.message || 'Failed to revoke writer access.');
    }
  };

  if (authLoading) {
    return <div className="p-8 text-pencil text-sm font-sans">Checking session...</div>;
  }

  if (!user) {
    return (
      <div className="py-12 font-sans space-y-4">
        <h1 className="font-serif font-semibold text-3xl text-ink tracking-tight">Profile</h1>
        <p className="text-pencil text-sm">You are currently browsing as a visitor (not signed in).</p>
        <Link
          to="/login"
          className="inline-block bg-ink text-paper text-sm font-medium px-4 py-2 hover:opacity-90"
        >
          Sign in with Google
        </Link>
      </div>
    );
  }

  const challengeCount = publications.filter((p) => p.topicType === 'challenge').length;
  const comparisonCount = publications.filter((p) => p.topicType === 'comparison').length;
  const blogCount = publications.filter((p) => p.topicType === 'blog').length;

  return (
    <div className="space-y-10 font-sans pb-16">
      {/* Account Info & Dashboard Header */}
      <section className="border-b border-rule pb-6">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <h1 className="font-serif font-bold text-3xl sm:text-4xl text-ink tracking-tight">
              Author Dashboard
            </h1>
            <p className="text-xs text-pencil mt-1">
              Personal contribution ledger, research stream, and access controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            className="text-xs text-pencil hover:text-ink underline"
          >
            Sign out
          </button>
        </div>

        {/* User Identity Badges */}
        <div className="bg-margin/40 border border-rule p-4 rounded-xs flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="text-pencil">Account:</span>
              <span className="text-ink font-semibold">{user.email}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-pencil">Author UID:</span>
              <code className="font-mono text-[11px] bg-paper px-1.5 py-0.5 border border-rule text-ink">
                {user.uid}
              </code>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-pencil">Status:</span>
            {isAdmin ? (
              <span className="text-xs font-semibold px-2 py-0.5 bg-marker text-marker-text border border-rule rounded-xs">
                Owner &amp; Administrator
              </span>
            ) : canEdit ? (
              <span className="text-xs font-semibold px-2 py-0.5 bg-margin text-biro border border-rule rounded-xs">
                Authorized Writer
              </span>
            ) : (
              <span className="text-xs text-pencil px-2 py-0.5 bg-paper border border-rule rounded-xs">
                Reader (Public)
              </span>
            )}
          </div>
        </div>

        {/* Dashboard Metric Stream Cards (1 blog = 1 pt) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="p-3 border border-rule bg-paper rounded-xs">
            <div className="flex items-center space-x-1.5 text-xs text-pencil mb-1">
              <Award className="w-3.5 h-3.5 text-biro" />
              <span>Total Points</span>
            </div>
            <div className="text-2xl font-bold font-mono text-ink">{publications.length} pts</div>
            <div className="text-[10px] text-pencil mt-0.5">1 pt per published topic</div>
          </div>

          <div className="p-3 border border-rule bg-paper rounded-xs">
            <div className="flex items-center space-x-1.5 text-xs text-pencil mb-1">
              <Sparkles className="w-3.5 h-3.5 text-pencil" />
              <span>Design Challenges</span>
            </div>
            <div className="text-2xl font-bold font-mono text-ink">{challengeCount}</div>
            <div className="text-[10px] text-pencil mt-0.5">Real-life architectures</div>
          </div>

          <div className="p-3 border border-rule bg-paper rounded-xs">
            <div className="flex items-center space-x-1.5 text-xs text-pencil mb-1">
              <BookOpen className="w-3.5 h-3.5 text-pencil" />
              <span>Comparisons</span>
            </div>
            <div className="text-2xl font-bold font-mono text-ink">{comparisonCount}</div>
            <div className="text-[10px] text-pencil mt-0.5">Technology trade-offs</div>
          </div>

          <div className="p-3 border border-rule bg-paper rounded-xs">
            <div className="flex items-center space-x-1.5 text-xs text-pencil mb-1">
              <Calendar className="w-3.5 h-3.5 text-pencil" />
              <span>Technical Blogs</span>
            </div>
            <div className="text-2xl font-bold font-mono text-ink">{blogCount}</div>
            <div className="text-[10px] text-pencil mt-0.5">Essays & deep dives</div>
          </div>
        </div>
      </section>

      {/* GitHub-style Contribution Graph Section */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif font-semibold text-2xl text-ink">
            Contribution Graph
          </h2>
          <span className="text-xs font-mono text-pencil">GitHub Heatmap Matrix</span>
        </div>

        <ContributionGraph topics={publications} />
      </section>

      {/* Admin Panel (Visible ONLY to Owner/Admin) */}
      {isAdmin && (
        <section className="space-y-6 border-t border-rule pt-8">
          <div className="border-b border-rule pb-2">
            <h2 className="font-serif font-semibold text-2xl text-ink">Admin Panel</h2>
            <p className="text-xs text-pencil mt-1">
              Manage writer permissions. Users granted writer access can create, edit, and publish study notes.
            </p>
          </div>

          {actionError && (
            <div className="p-3 bg-margin border border-redline text-xs text-redline font-sans">
              {actionError}
            </div>
          )}

          {actionSuccess && (
            <div className="p-3 bg-margin border border-rule text-xs text-ink font-sans">
              {actionSuccess}
            </div>
          )}

          {/* Form to Grant Writer Access */}
          <form onSubmit={handleGrantAccess} className="bg-margin p-4 border border-rule space-y-3">
            <div className="text-xs font-semibold text-ink uppercase tracking-wider">
              Grant Writer Access
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-pencil mb-1">User UID</label>
                <input
                  type="text"
                  value={newUid}
                  onChange={(e) => setNewUid(e.target.value)}
                  placeholder="e.g. 7qXfO6..."
                  className="w-full text-xs font-mono p-2 bg-paper border border-rule text-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-pencil mb-1">User Email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="writer@example.com"
                  className="w-full text-xs p-2 bg-paper border border-rule text-ink focus:outline-none"
                />
              </div>
            </div>
            <div className="pt-1 text-right">
              <button
                type="submit"
                className="bg-ink text-paper text-xs font-medium px-4 py-1.5 hover:opacity-90 transition-opacity"
              >
                Add writer
              </button>
            </div>
          </form>

          {/* Student Access Requests Inbox */}
          <div className="pt-4 border-t border-rule space-y-3">
            <div>
              <h3 className="font-serif font-semibold text-lg text-ink">
                Student Access Requests ({studentRequests.length})
              </h3>
              <p className="text-xs text-pencil">
                Messages from students without an institutional email requesting access.
              </p>
            </div>
            {loadingRequests ? (
              <div className="text-xs text-pencil animate-pulse">Loading requests...</div>
            ) : studentRequests.length === 0 ? (
              <p className="text-xs text-pencil italic">No pending student access requests.</p>
            ) : (
              <div className="border border-rule divide-y divide-rule bg-paper max-h-80 overflow-y-auto">
                {studentRequests.map((req) => (
                  <div key={req.id} className="p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-ink">
                        {req.name} <span className="font-mono font-normal text-biro">({req.email})</span>
                      </div>
                      {req.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteStudentRequest(req.id!)}
                          className="text-[11px] text-redline hover:underline shrink-0"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] text-pencil">
                      <strong>Region:</strong> {req.region} &bull; <strong>Institute:</strong> {req.institute}
                    </div>
                    <p className="text-xs text-ink bg-margin/40 p-2 border border-rule/60">
                      {req.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manage All Published Blogs & Topics (Admin control to Archive or Delete) */}
          <div className="pt-4 border-t border-rule space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif font-semibold text-lg text-ink">
                  Manage All Published Articles & Blogs ({allTopics.length})
                </h3>
                <p className="text-xs text-pencil">
                  Admin control: browse all published topics across all writers. Archive or permanently delete content.
                </p>
              </div>

              {/* Filters */}
              <div className="flex items-center space-x-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setTopicFilter('all')}
                  className={`px-2 py-1 rounded-xs border transition-colors ${
                    topicFilter === 'all'
                      ? 'bg-ink text-paper border-ink font-medium'
                      : 'bg-paper text-pencil border-rule hover:text-ink'
                  }`}
                >
                  All ({allTopics.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTopicFilter('blog')}
                  className={`px-2 py-1 rounded-xs border transition-colors ${
                    topicFilter === 'blog'
                      ? 'bg-ink text-paper border-ink font-medium'
                      : 'bg-paper text-pencil border-rule hover:text-ink'
                  }`}
                >
                  Blogs ({allTopics.filter((t) => t.topicType === 'blog').length})
                </button>
                <button
                  type="button"
                  onClick={() => setTopicFilter('archived')}
                  className={`px-2 py-1 rounded-xs border transition-colors ${
                    topicFilter === 'archived'
                      ? 'bg-ink text-paper border-ink font-medium'
                      : 'bg-paper text-pencil border-rule hover:text-ink'
                  }`}
                >
                  Archived ({allTopics.filter((t) => t.isArchived).length})
                </button>
                {allTopics.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteAllTopicsAdmin}
                    className="ml-2 flex items-center space-x-1 px-2.5 py-1 rounded-xs border border-redline bg-redline text-white hover:opacity-90 font-semibold transition-opacity"
                    title="Permanently delete all articles"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete All</span>
                  </button>
                )}
              </div>
            </div>

            {loadingAllTopics ? (
              <div className="text-xs text-pencil animate-pulse py-4">Loading topics list...</div>
            ) : allTopics.length === 0 ? (
              <p className="text-xs text-pencil italic">No topics found in database.</p>
            ) : (
              <div className="border border-rule divide-y divide-rule bg-paper max-h-96 overflow-y-auto">
                {(() => {
                  const filtered = allTopics.filter((t) => {
                    if (topicFilter === 'blog') return t.topicType === 'blog';
                    if (topicFilter === 'archived') return Boolean(t.isArchived);
                    return true;
                  });

                  // Build hierarchical tree ordered by level (0 = independent, 1 = child, 2 = grandchild, ...)
                  const slugSet = new Set(filtered.map((t) => t.slug));
                  const childrenMap = new Map<string, Topic[]>();
                  const roots: Topic[] = [];

                  for (const t of filtered) {
                    if (t.parentSlug && slugSet.has(t.parentSlug) && t.parentSlug !== t.slug) {
                      const list = childrenMap.get(t.parentSlug) || [];
                      list.push(t);
                      childrenMap.set(t.parentSlug, list);
                    } else {
                      roots.push(t);
                    }
                  }

                  const sortByOrder = (a: Topic, b: Topic) =>
                    (a.orderIndex ?? 0) - (b.orderIndex ?? 0) || a.title.localeCompare(b.title);

                  roots.sort(sortByOrder);
                  for (const list of childrenMap.values()) {
                    list.sort(sortByOrder);
                  }

                  const treeRows: Array<{ topic: Topic; depth: number }> = [];
                  const visited = new Set<string>();

                  const traverse = (node: Topic, depth: number) => {
                    if (visited.has(node.slug)) return;
                    visited.add(node.slug);
                    treeRows.push({ topic: node, depth });
                    const kids = childrenMap.get(node.slug) || [];
                    for (const k of kids) {
                      traverse(k, depth + 1);
                    }
                  };

                  for (const r of roots) {
                    traverse(r, 0);
                  }

                  return treeRows.map(({ topic: t, depth }) => (
                    <div
                      key={t.slug}
                      style={{ paddingLeft: `${12 + depth * 20}px` }}
                      className="pr-3 py-2.5 flex items-center justify-between text-xs hover:bg-margin/40 transition-colors"
                    >
                      <div className="space-y-0.5 max-w-[70%]">
                        <div className="flex items-center space-x-2">
                          {depth > 0 && (
                            <span className="font-mono text-pencil select-none">└─</span>
                          )}
                          <span className="text-[10px] font-mono px-1 py-0.2 bg-[#E6ECF8] text-[#003399] border border-[#99B3D6] rounded-xs">
                            L{depth}
                          </span>
                          <Link
                            to={t.parentSlug ? `/t/${t.parentSlug}/${t.slug}` : `/t/${t.slug}`}
                            className="font-medium text-ink hover:text-biro flex items-center space-x-1"
                          >
                            <span>{t.title}</span>
                            <ExternalLink className="w-3 h-3 text-pencil inline shrink-0" />
                          </Link>
                          {t.isArchived && (
                            <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-redline/10 text-redline border border-redline/30 rounded-xs">
                              Archived
                            </span>
                          )}
                          {t.topicType && (
                            <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-margin text-pencil border border-rule rounded-xs">
                              {t.topicType}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-pencil flex items-center space-x-2">
                          <span>{t.parentSlug ? `/t/${t.parentSlug}/${t.slug}` : `/t/${t.slug}`}</span>
                          {t.authorEmail && (
                            <>
                              <span>•</span>
                              <span>By: {t.authorEmail}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Admin Actions */}
                      <div className="flex items-center space-x-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleArchive(t.slug, Boolean(t.isArchived))}
                          className="flex items-center space-x-1 px-2 py-1 text-xs border border-rule bg-margin hover:border-ink text-pencil hover:text-ink rounded-xs transition-colors"
                          title={t.isArchived ? 'Restore to public list' : 'Archive topic'}
                        >
                          {t.isArchived ? (
                            <>
                              <RotateCcw className="w-3 h-3 text-biro" />
                              <span>Restore</span>
                            </>
                          ) : (
                            <>
                              <Archive className="w-3 h-3 text-pencil" />
                              <span>Archive</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTopicAdmin(t.slug, t.title)}
                          className="flex items-center space-x-1 px-2 py-1 text-xs border border-redline/40 bg-margin hover:bg-redline/10 text-redline rounded-xs transition-colors"
                          title="Permanently delete topic"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-ink uppercase tracking-wider mb-2">
              Authorized Writers ({writers.length})
            </div>
            {loadingWriters ? (
              <div className="text-xs text-pencil animate-pulse">Loading writers list...</div>
            ) : writers.length === 0 ? (
              <p className="text-xs text-pencil italic">
                No external writers authorized yet. Add a user&apos;s UID above to give them writer permissions.
              </p>
            ) : (
              <div className="divide-y divide-rule border border-rule bg-paper">
                {writers.map((writer) => (
                  <div
                    key={writer.uid}
                    className="p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-medium text-ink">{writer.email}</span>
                      <div className="text-[11px] text-pencil font-mono mt-0.5">
                        UID: {writer.uid}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRevokeAccess(writer.uid, writer.email)}
                      className="text-xs text-redline hover:underline ml-4"
                    >
                      Revoke access
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
