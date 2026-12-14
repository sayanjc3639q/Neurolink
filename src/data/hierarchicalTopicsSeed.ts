import { Timestamp } from 'firebase/firestore';
import { Topic } from '../lib/types';

function makeDoc(heading: string, body: string) {
  return JSON.stringify({
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: heading }] },
      { type: 'paragraph', content: [{ type: 'text', text: body }] },
    ],
  });
}

const nowTs = Timestamp.fromMillis(Date.now());

export const HIERARCHICAL_SEED_TOPICS: Topic[] = [
  {
    slug: 'git',
    title: 'Git',
    titleLower: 'git',
    summary: 'Distributed version control system tracking snapshots of a codebase as a content-addressed directed acyclic graph (DAG).',
    content: makeDoc(
      'Overview',
      'Git is a distributed version control system designed for speed, data integrity, and non-linear branching workflows. Every object in Git—blobs, trees, commits, and tags—is content-addressed by its SHA-1/SHA-256 hash.'
    ),
    contentText: 'Git is a distributed version control system designed for speed, data integrity, and non-linear branching workflows.',
    headings: [{ id: 'overview', level: 2, text: 'Overview' }],
    outgoingLinks: ['github'],
    tags: ['git', 'version-control', 'distributed-systems'],
    topicType: 'note',
    parentSlug: null,
    orderIndex: 0,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
  {
    slug: 'repository',
    title: 'Repository',
    titleLower: 'repository',
    summary: 'The .git object database and working tree that stores every historical snapshot, branch ref, and configuration.',
    content: makeDoc(
      'Internal Layout',
      'A Git repository consists of the working directory, the staging index (.git/index), and the object database (.git/objects). Running git init creates this directory structure locally.'
    ),
    contentText: 'A Git repository consists of the working directory, the staging index, and the object database.',
    headings: [{ id: 'internal-layout', level: 2, text: 'Internal Layout' }],
    outgoingLinks: ['git', 'commit'],
    tags: ['git', 'version-control'],
    topicType: 'note',
    parentSlug: 'git',
    orderIndex: 1,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
  {
    slug: 'commit',
    title: 'Commit',
    titleLower: 'commit',
    summary: 'An immutable snapshot node in Git’s DAG pointing to a root tree, parent commit(s), author metadata, and message.',
    content: makeDoc(
      'Commit Object Anatomy',
      'Each commit records a pointer to a root tree object, zero or more parent commit hashes, author/committer timestamps, and a commit message. Because its ID is the hash of its contents and parents, history is tamper-evident.'
    ),
    contentText: 'Each commit records a pointer to a root tree object, zero or more parent commit hashes, and author metadata.',
    headings: [{ id: 'commit-object-anatomy', level: 2, text: 'Commit Object Anatomy' }],
    outgoingLinks: ['git', 'repository', 'push-pull-fork'],
    tags: ['git', 'version-control'],
    topicType: 'note',
    parentSlug: 'git',
    orderIndex: 2,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
  {
    slug: 'push-pull-fork',
    title: 'Push, Pull & Fork',
    titleLower: 'push, pull & fork',
    summary: 'Remote synchronization primitives for publishing local commits (push), fetching/merging upstream changes (pull), and cloning server-side.',
    content: makeDoc(
      'Remote Synchronization',
      'git push uploads local commit objects and updates remote branch refs. git pull combines git fetch with git merge (or rebase) to integrate upstream work. Forking creates an independent server-side copy on platforms like [[GitHub]].'
    ),
    contentText: 'git push uploads local commit objects and updates remote branch refs. git pull integrates upstream work.',
    headings: [{ id: 'remote-synchronization', level: 2, text: 'Remote Synchronization' }],
    outgoingLinks: ['git', 'github', 'commit'],
    tags: ['git', 'github', 'version-control'],
    topicType: 'note',
    parentSlug: 'git',
    orderIndex: 3,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
  {
    slug: 'github',
    title: 'GitHub',
    titleLower: 'github',
    summary: 'Collaborative code hosting platform built around Git repositories, pull requests, issue tracking, and CI/CD workflows.',
    content: makeDoc(
      'Overview',
      'GitHub hosts remote [[Git]] repositories and layers collaboration primitives—such as Pull Requests, Issues, and Actions—on top of distributed version control.'
    ),
    contentText: 'GitHub hosts remote Git repositories and layers collaboration primitives on top of distributed version control.',
    headings: [{ id: 'overview', level: 2, text: 'Overview' }],
    outgoingLinks: ['git', 'push-pull-fork'],
    tags: ['github', 'git', 'collaboration'],
    topicType: 'note',
    parentSlug: null,
    orderIndex: 0,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
  {
    slug: 'issues',
    title: 'Issues & Pull Requests',
    titleLower: 'issues & pull requests',
    summary: 'Structured bug tracking, feature proposals, and code-review workflows connecting forked branches back to upstream repositories.',
    content: makeDoc(
      'Code Review & Triage',
      'Issues track defects and design discussions, while Pull Requests propose merging a feature branch into a target branch after peer review and automated checks.'
    ),
    contentText: 'Issues track defects and design discussions, while Pull Requests propose merging a feature branch.',
    headings: [{ id: 'code-review-triage', level: 2, text: 'Code Review & Triage' }],
    outgoingLinks: ['github', 'git', 'push-pull-fork'],
    tags: ['github', 'git', 'collaboration'],
    topicType: 'note',
    parentSlug: 'github',
    orderIndex: 1,
    createdAt: nowTs,
    updatedAt: nowTs,
  },
];

export function getSeedTopic(slug: string, parentSlug?: string): Topic | null {
  if (parentSlug) {
    return HIERARCHICAL_SEED_TOPICS.find((t) => t.slug === slug && t.parentSlug === parentSlug) || null;
  }
  return HIERARCHICAL_SEED_TOPICS.find((t) => t.slug === slug) || null;
}

export function getSeedChildren(parentSlug: string): Topic[] {
  return HIERARCHICAL_SEED_TOPICS.filter((t) => t.parentSlug === parentSlug).sort(
    (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
  );
}
