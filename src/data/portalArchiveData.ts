export interface SeminarItem {
  id: string;
  date: string;
  title: string;
  speaker: string;
  affiliation: string;
  venue: string;
  track: 'Distributed Systems' | 'Storage & DB' | 'Systems & Unix';
  abstract: string;
  slidesSummary: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string;
  year: number;
  status: 'Archival Monograph' | 'Working Paper';
  category: string;
  abstract: string;
  bibtex: string;
}

export const PORTAL_CATEGORIES = [
  {
    name: 'Distributed Systems & Consensus',
    count: 14,
    description: 'Raft, Paxos, Replicated Logs, Centralized VCS, Vector Clocks',
    tag: 'distributed-systems',
  },
  {
    name: 'Algorithms & Data Structures',
    count: 22,
    description: 'Binary Search, LSM-Trees, Graph Traversal, B+Trees, Bloom Filters',
    tag: 'algorithms',
  },
  {
    name: 'Operating Systems & Kernels',
    count: 9,
    description: 'Virtual Memory, Unix File Descriptors, Scheduling, Copy-on-Write',
    tag: 'operating-systems',
  },
  {
    name: 'Networking & Protocols',
    count: 11,
    description: 'TCP Congestion Control, BGP, HTTP/1.1, DNS Resolution, TLS',
    tag: 'networking',
  },
];

export const SEMINARS_ARCHIVE: SeminarItem[] = [
  {
    id: 'SEM-99-01',
    date: 'Nov 18, 1999',
    title: 'Practical State Machine Replication Under Asymmetric Network Partitions',
    speaker: 'Prof. H. Krishnan',
    affiliation: 'Dept. of Computer Science',
    venue: 'Lecture Hall B / Online Relay',
    track: 'Distributed Systems',
    abstract:
      'An empirical study of leader election stability and log divergence when WAN links experience asymmetric packet drops. Demonstrates bounded-staleness quorum reads without sacrificing linearizability.',
    slidesSummary: '38 slides • Includes quorum intersection proofs, packet-drop traces, and state-transition diagrams.',
  },
  {
    id: 'SEM-99-02',
    date: 'Dec 02, 1999',
    title: 'Write Amplification in Log-Structured Merge Trees: A Quantitative Analysis',
    speaker: 'Dr. M. Alverez',
    affiliation: 'Systems & Storage Lab',
    venue: 'Room 304, Engineering Annex',
    track: 'Storage & DB',
    abstract:
      'Compares leveled vs. tiered compaction strategies across SSD and spinning-disk workloads, deriving closed-form bounds on space and write amplification.',
    slidesSummary: '44 slides • Benchmark tables, SSTable layout diagrams, and bloom filter sizing formulas.',
  },
  {
    id: 'SEM-00-01',
    date: 'Jan 14, 2000',
    title: 'Zero-Copy I/O Paths in Modern Unix Kernels',
    speaker: 'K. Takahashi',
    affiliation: 'Kernel Architecture Group',
    venue: 'Main Auditorium',
    track: 'Systems & Unix',
    abstract:
      'Traces the lifecycle of a network packet from NIC ring buffer to user-space socket, contrasting mmap(), sendfile(), and splice() syscalls.',
    slidesSummary: '31 slides • Kernel page-cache schematics and syscall latency histograms.',
  },
  {
    id: 'SEM-00-02',
    date: 'Feb 09, 2000',
    title: 'Centralized vs. Distributed Version Control: Graph Topology & Merge Semantics',
    speaker: 'R. Lindqvist',
    affiliation: 'Software Engineering Colloquium',
    venue: 'Lecture Hall A',
    track: 'Distributed Systems',
    abstract:
      'Examines DAG-based snapshot models versus trunk-and-branch lock-step repositories, focusing on three-way merge invariants and rebase history rewriting.',
    slidesSummary: '29 slides • Commit DAG topologies and conflict resolution walkthroughs.',
  },
  {
    id: 'SEM-01-01',
    date: 'Mar 22, 2001',
    title: 'Lock-Free Skip Lists for Concurrent In-Memory Indexing',
    speaker: 'Dr. S. Subramanian',
    affiliation: 'Parallel Computing Institute',
    venue: 'Seminar Room 102',
    track: 'Storage & DB',
    abstract:
      'Presents a practical compare-and-swap (CAS) skip list implementation that avoids global reader-writer locks under high-contention multi-core workloads.',
    slidesSummary: '35 slides • Memory-barrier ordering rules and ABA problem mitigations.',
  },
  {
    id: 'SEM-01-02',
    date: 'May 10, 2001',
    title: 'Virtual Memory Page Replacement: From Belady’s MIN to Clock-Pro',
    speaker: 'Prof. E. Vance',
    affiliation: 'Operating Systems Group',
    venue: 'Lecture Hall B',
    track: 'Systems & Unix',
    abstract:
      'Evaluates scan-resistant page replacement algorithms under mixed sequential-scan and random-access workloads.',
    slidesSummary: '40 slides • Hit-ratio curves and TLB shootdown cost analysis.',
  },
  {
    id: 'SEM-02-01',
    date: 'Sep 19, 2002',
    title: 'Byzantine Fault Tolerance at Internet Scale: Overhead & Reality',
    speaker: 'Dr. L. Chen',
    affiliation: 'Distributed Protocols Lab',
    venue: 'Online Relay / Hall C',
    track: 'Distributed Systems',
    abstract:
      'Analyzes O(n^2) message complexity in PBFT and explores threshold signatures for reducing coordinator bottlenecks.',
    slidesSummary: '42 slides • Message-complexity matrices and view-change protocol traces.',
  },
  {
    id: 'SEM-02-02',
    date: 'Nov 07, 2002',
    title: 'B-Tree Latch Crabbing & Prefix Compression in Relational Engines',
    speaker: 'J. Kowalski',
    affiliation: 'Database Internals Group',
    venue: 'Room 210',
    track: 'Storage & DB',
    abstract:
      'Walks through optimistic latch coupling and key-prefix compression techniques that double fanout on 8KB database pages.',
    slidesSummary: '33 slides • Page-split animations and concurrency trace logs.',
  },
  {
    id: 'SEM-03-01',
    date: 'Feb 12, 2003',
    title: 'Unix File Descriptors, Epoll, and the C10K Problem',
    speaker: 'M. O’Connor',
    affiliation: 'Network Systems Lab',
    venue: 'Main Auditorium',
    track: 'Systems & Unix',
    abstract:
      'Explains why O(n) select()/poll() loops degrade at 10,000+ concurrent connections and how edge-triggered readiness queues solve it.',
    slidesSummary: '27 slides • Reactor pattern diagrams and kernel fd-table internals.',
  },
  {
    id: 'SEM-03-02',
    date: 'Apr 03, 2003',
    title: 'Consistent Hashing & Virtual Nodes in Elastic Key-Value Rings',
    speaker: 'Dr. A. Patel',
    affiliation: 'Cloud & Distributed Systems',
    venue: 'Lecture Hall A',
    track: 'Distributed Systems',
    abstract:
      'Derives key-distribution variance bounds with k virtual nodes per physical server and analyzes rebalancing traffic during node joins.',
    slidesSummary: '30 slides • Ring topology diagrams and skew-mitigation charts.',
  },
  {
    id: 'SEM-26-01',
    date: 'Nov 28, 2026',
    title: 'Winter Colloquium: Deterministic Simulation Testing for Distributed Storage',
    speaker: 'Prof. H. Krishnan & Panel',
    affiliation: 'Neurolink! Systems Colloquium',
    venue: 'Virtual Hall 1 / Archive Relay',
    track: 'Distributed Systems',
    abstract:
      'Demonstrates how simulated clocks, deterministic PRNGs, and fault-injecting network layers uncover rare split-brain bugs in seconds.',
    slidesSummary: '50 slides • Full simulation harness architecture and bug-reproduction logs.',
  },
  {
    id: 'SEM-26-02',
    date: 'Dec 12, 2026',
    title: 'Modern Write-Ahead Logging: Group Commit & NVMe Flush Semantics',
    speaker: 'Dr. M. Alverez',
    affiliation: 'Storage Systems Group',
    venue: 'Lecture Hall B / Online Relay',
    track: 'Storage & DB',
    abstract:
      'Examines fsync() durability guarantees, NVMe volatile write caches, and group-commit batching for high-throughput OLTP.',
    slidesSummary: '36 slides • I/O queue depth benchmarks and WAL record layouts.',
  },
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'NL-TR-99-01',
    title: 'Time, Clocks, and the Ordering of Events in a Distributed System (Annotated)',
    authors: 'L. Lamport (Annotated by Neurolink! Editorial)',
    year: 1999,
    status: 'Archival Monograph',
    category: 'Distributed Systems',
    abstract: 'Foundational monograph defining happens-before relations, logical clocks, and total ordering in asynchronous message-passing systems.',
    bibtex: `@techreport{nl_tr_99_01,\n  author = {Lamport, Leslie},\n  title = {Time, Clocks, and the Ordering of Events in a Distributed System},\n  institution = {Neurolink! Archival Monograph Series},\n  number = {NL-TR-99-01},\n  year = {1999}\n}`,
  },
  {
    id: 'NL-TR-99-04',
    title: 'The Part-Time Parliament: Paxos Made Concrete for Systems Engineers',
    authors: 'H. Krishnan, R. Subramanian',
    year: 1999,
    status: 'Archival Monograph',
    category: 'Distributed Systems',
    abstract: 'A step-by-step operational walkthrough of single-decree and multi-Paxos with concrete ballot numbers and failure recovery.',
    bibtex: `@techreport{nl_tr_99_04,\n  author = {Krishnan, H. and Subramanian, R.},\n  title = {The Part-Time Parliament: Paxos Made Concrete for Systems Engineers},\n  institution = {Neurolink! Technical Reports},\n  number = {NL-TR-99-04},\n  year = {1999}\n}`,
  },
  {
    id: 'NL-TR-00-02',
    title: 'A Log-Structured Merge-Tree (LSM-Tree) Storage Engine Specification',
    authors: 'M. Alverez, P. O’Neil',
    year: 2000,
    status: 'Archival Monograph',
    category: 'Storage & DB',
    abstract: 'Formalizes memtable flushing, immutable SSTable runs, and rolling merge compaction for write-heavy workloads.',
    bibtex: `@techreport{nl_tr_00_02,\n  author = {Alverez, M. and O'Neil, P.},\n  title = {A Log-Structured Merge-Tree Storage Engine Specification},\n  institution = {Neurolink! Technical Reports},\n  number = {NL-TR-00-02},\n  year = {2000}\n}`,
  },
  {
    id: 'NL-TR-00-07',
    title: 'Architectural Styles and the Design of Network-based Software Architectures (REST)',
    authors: 'R. T. Fielding',
    year: 2000,
    status: 'Archival Monograph',
    category: 'Networking',
    abstract: 'Defines the REST architectural constraints—statelessness, uniform interface, cacheability, and layered systems.',
    bibtex: `@phdthesis{nl_tr_00_07,\n  author = {Fielding, Roy Thomas},\n  title = {Architectural Styles and the Design of Network-based Software Architectures},\n  school = {UC Irvine / Neurolink! Archive},\n  year = {2000}\n}`,
  },
  {
    id: 'NL-TR-01-03',
    title: 'Chord: A Scalable Peer-to-Peer Lookup Protocol for Internet Applications',
    authors: 'I. Stoica, R. Morris, D. Karger',
    year: 2001,
    status: 'Archival Monograph',
    category: 'Distributed Systems',
    abstract: 'Introduces consistent hashing finger tables achieving O(log N) lookup hops in decentralized overlay networks.',
    bibtex: `@techreport{nl_tr_01_03,\n  author = {Stoica, Ion and Morris, Robert and Karger, David},\n  title = {Chord: A Scalable Peer-to-Peer Lookup Protocol},\n  institution = {Neurolink! Archive},\n  number = {NL-TR-01-03},\n  year = {2001}\n}`,
  },
  {
    id: 'NL-TR-01-09',
    title: 'The Slab Allocator: An Object-Caching Kernel Memory Allocator',
    authors: 'J. Bonwick',
    year: 2001,
    status: 'Archival Monograph',
    category: 'Operating Systems',
    abstract: 'Details object-caching, magazine layers, and hardware cache-line coloring to eliminate internal fragmentation.',
    bibtex: `@techreport{nl_tr_01_09,\n  author = {Bonwick, Jeff},\n  title = {The Slab Allocator: An Object-Caching Kernel Memory Allocator},\n  institution = {Neurolink! Systems Archive},\n  number = {NL-TR-01-09},\n  year = {2001}\n}`,
  },
  {
    id: 'NL-TR-02-01',
    title: 'ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking',
    authors: 'C. Mohan, D. Haderle',
    year: 2002,
    status: 'Archival Monograph',
    category: 'Storage & DB',
    abstract: 'Explains steal/no-force buffer management, physiological logging, and the Analysis-Redo-Undo crash recovery pass.',
    bibtex: `@techreport{nl_tr_02_01,\n  author = {Mohan, C. and Haderle, D.},\n  title = {ARIES: A Transaction Recovery Method},\n  institution = {Neurolink! Database Archive},\n  number = {NL-TR-02-01},\n  year = {2002}\n}`,
  },
  {
    id: 'NL-TR-02-05',
    title: 'Congestion Avoidance and Control in TCP/IP Networks',
    authors: 'V. Jacobson',
    year: 2002,
    status: 'Archival Monograph',
    category: 'Networking',
    abstract: 'Establishes slow-start, congestion-avoidance, and fast-retransmit algorithms that prevent internetwork collapse.',
    bibtex: `@techreport{nl_tr_02_05,\n  author = {Jacobson, Van},\n  title = {Congestion Avoidance and Control},\n  institution = {Neurolink! Networking Archive},\n  number = {NL-TR-02-05},\n  year = {2002}\n}`,
  },
  {
    id: 'NL-TR-03-02',
    title: 'The Google File System: Chunked Distributed Storage on Commodity Hardware',
    authors: 'S. Ghemawat, H. Gobioff, S. Leung',
    year: 2003,
    status: 'Archival Monograph',
    category: 'Distributed Systems',
    abstract: 'Describes 64MB chunk replication, single-master metadata, and append-only mutation semantics.',
    bibtex: `@techreport{nl_tr_03_02,\n  author = {Ghemawat, Sanjay and Gobioff, Howard and Leung, Shun-Tak},\n  title = {The Google File System},\n  institution = {Neurolink! Archive},\n  number = {NL-TR-03-02},\n  year = {2003}\n}`,
  },
  {
    id: 'NL-TR-03-08',
    title: 'Space/Time Trade-offs in Hash Coding with Allowable Errors (Bloom Filters)',
    authors: 'B. H. Bloom',
    year: 2003,
    status: 'Archival Monograph',
    category: 'Algorithms',
    abstract: 'Derives optimal hash-function counts and bit-array sizing for probabilistic set membership.',
    bibtex: `@techreport{nl_tr_03_08,\n  author = {Bloom, Burton H.},\n  title = {Space/Time Trade-offs in Hash Coding with Allowable Errors},\n  institution = {Neurolink! Algorithms Archive},\n  number = {NL-TR-03-08},\n  year = {2003}\n}`,
  },
  {
    id: 'NL-WP-26-01',
    title: 'In Search of an Understandable Consensus Algorithm (Raft Study Guide)',
    authors: 'D. Ongaro, J. Ousterhout',
    year: 2026,
    status: 'Working Paper',
    category: 'Distributed Systems',
    abstract: 'Decomposes consensus into leader election, log replication, and safety invariants with worked term-change examples.',
    bibtex: `@techreport{nl_wp_26_01,\n  author = {Ongaro, Diego and Ousterhout, John},\n  title = {In Search of an Understandable Consensus Algorithm},\n  institution = {Neurolink! Working Papers},\n  number = {NL-WP-26-01},\n  year = {2026}\n}`,
  },
  {
    id: 'NL-WP-26-02',
    title: 'Centralized vs. Distributed Version Control: A Formal Comparison',
    authors: 'Neurolink! Systems Editorial',
    year: 2026,
    status: 'Working Paper',
    category: 'Software Engineering',
    abstract: 'Compares lock-step Subversion revisions against content-addressed Git DAGs under disconnected operation.',
    bibtex: `@techreport{nl_wp_26_02,\n  author = {Neurolink Editorial},\n  title = {Centralized vs. Distributed Version Control},\n  institution = {Neurolink! Working Papers},\n  number = {NL-WP-26-02},\n  year = {2026}\n}`,
  },
  {
    id: 'NL-WP-26-03',
    title: 'Cache-Oblivious B-Trees and Van Emde Boas Layouts',
    authors: 'K. Takahashi, E. Vance',
    year: 2026,
    status: 'Working Paper',
    category: 'Algorithms',
    abstract: 'Analyzes recursive memory layouts that achieve optimal L1/L2 cache transfers without knowing cache-line size.',
    bibtex: `@techreport{nl_wp_26_03,\n  author = {Takahashi, K. and Vance, E.},\n  title = {Cache-Oblivious B-Trees},\n  institution = {Neurolink! Working Papers},\n  number = {NL-WP-26-03},\n  year = {2026}\n}`,
  },
  {
    id: 'NL-WP-26-04',
    title: 'Tail Latency at Scale: Hedged Requests and Speculative Execution',
    authors: 'L. Chen',
    year: 2026,
    status: 'Working Paper',
    category: 'Distributed Systems',
    abstract: 'Quantifies how p99 latency compounds across fan-out RPC trees and how hedged requests bound tail amplification.',
    bibtex: `@techreport{nl_wp_26_04,\n  author = {Chen, L.},\n  title = {Tail Latency at Scale},\n  institution = {Neurolink! Working Papers},\n  number = {NL-WP-26-04},\n  year = {2026}\n}`,
  },
  {
    id: 'NL-WP-26-05',
    title: 'Deterministic Simulation Testing for Fault-Tolerant Databases',
    authors: 'H. Krishnan',
    year: 2026,
    status: 'Working Paper',
    category: 'Storage & DB',
    abstract: 'Blueprint for abstracting time, disk I/O, and network sockets behind deterministic simulation interfaces.',
    bibtex: `@techreport{nl_wp_26_05,\n  author = {Krishnan, H.},\n  title = {Deterministic Simulation Testing for Fault-Tolerant Databases},\n  institution = {Neurolink! Working Papers},\n  number = {NL-WP-26-05},\n  year = {2026}\n}`,
  },
];
