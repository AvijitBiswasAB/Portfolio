// Single source of truth for the portfolio content.
// Edit this file to update what the site shows — the frontend reads it via GET /api/profile.

export const profile = {
  name: 'Avijit Biswas',
  headline: 'AI Engineer · Full-Stack Developer · Competitive Programmer',
  tagline:
    'I build agentic AI learning systems, production apps, and RAG platforms — and have solved 4,000+ algorithmic problems.',
  location: 'India',
  email: 'avijitbiswas2383@gmail.com',
  resumeUrl: '',
  socials: {
    github: 'https://github.com/BiswasAvijit',
    linkedin: 'https://in.linkedin.com/in/avijit-biswas-9489b725b',
  },

  stats: [
    { label: 'Problems solved', value: '4,000+' },
    { label: 'LeetCode max', value: '2167', note: 'Guardian' },
    { label: 'CodeChef max', value: '2226', note: '6★' },
    { label: 'Codeforces', value: 'Expert' },
  ],

  education: [
    {
      school: 'Indian Institute of Information Technology, Jabalpur',
      short: 'IIIT Jabalpur',
      degree: 'Bachelor of Technology (B.Tech)',
      field: 'Computer Science and Engineering (CSE)',
      period: '2022 – 2026',
    },
  ],

  experience: [
    {
      role: 'Technical Intern — Distributed Systems',
      org: 'Cisco',
      type: 'Internship',
      points: [
        'Integrated AI/ML-assisted automation into Cisco IOS XR workflows to improve build efficiency and system reliability.',
        'Developed Python scripts for log analysis, data preprocessing, and engineering task automation.',
        'Applied intelligent log analysis to identify recurring errors and accelerate root cause analysis.',
        'Optimized C code and build configurations to streamline software integration.',
        'Troubleshot firmware upgrade issues through log analysis and debugging techniques.',
        'Automated validation workflows to improve software quality and firmware integration reliability.',
      ],
      tags: ['Python', 'C', 'AI/ML', 'IOS XR', 'Log Analysis', 'Automation'],
    },
    {
      role: 'AI Engineer — Product Development',
      org: 'Robokidz',
      type: 'Internship',
      points: [
        'Architected a multimodal AI teaching system combining computer vision, LLMs, persistent memory, and adaptive decisions for personalized learning.',
        'Built real-time affect recognition with Vision Transformers, CNNs, and temporal modeling to identify student engagement and confusion.',
        'Generated contextual teaching interventions from emotional signals, lesson state, and historical interactions.',
        'Developed event-based mood tracking and LangGraph RAG workflows for long-term memory and context-aware responses.',
        'Designed an adaptive intervention policy using confidence thresholds, cooldowns, and contextual bandits.',
        'Benchmarked open-weight LLMs on local GPUs and compared RAG personalization with no-memory and LoRA approaches.',
        'Integrated text-to-speech and an animated avatar for real-time conversational teaching while optimizing response latency.',
      ],
      tags: ['Agentic AI', 'Computer Vision', 'LLMs', 'LangGraph', 'RAG', 'LoRA'],
    },
    {
      role: 'Research Intern — Hardware Security',
      org: 'Key-Based Logic Locking',
      type: 'Research',
      points: [
        'Developing a system and method for implementing input-dependent key-based logic locking to secure integrated circuits.',
        'Patented project (Patent No. 526207) under Dr. Vijaypal Singh Rathor, funded by the Data Security Council of India.',
        'Proposed a solution and implemented it on Raspberry Pi.',
        'Implemented encryption methods and conducted analyses on Raspberry Pi.',
      ],
      tags: ['Hardware Security', 'Raspberry Pi', 'Encryption', 'Patent'],
    },
  ],

  projects: [
    {
      name: 'NextJobSeeker',
      summary:
        'A full-stack job search app published on the Google Play Store and Apple App Store, with AI-powered job recommendations.',
      points: [
        'Built secure REST APIs for jobs, companies, favorites, feedback, and account management.',
        'Designed AI job matching based on user skills, profiles, and job requirements.',
        'Optimized MongoDB models and queries for listings, profiles, applications, and recommendations.',
        'Integrated Firebase Authentication, AWS backend services, and Firebase Cloud Messaging for job alerts.',
      ],
      tags: ['React Native', 'Node.js', 'MongoDB', 'Firebase', 'AWS'],
      links: [
        { label: 'Website', url: 'https://nextjobseeker.com/' },
        { label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.nextjobseeker.app' },
        { label: 'App Store', url: 'https://apps.apple.com/au/app/nextjobseeker/id6761741828' },
      ],
      featured: true,
    },
    {
      name: 'YtHelper',
      summary:
        'A full-stack Retrieval-Augmented Generation (RAG) system that indexes blog articles and YouTube transcripts for semantic search with precise timestamp retrieval.',
      points: [
        'Built asynchronous Vercel Workflows for extraction, chunking, embedding, and vector indexing.',
        'Used Neon PostgreSQL and Drizzle ORM to store embeddings and support similarity-based retrieval.',
        'Designed retrieval workflows for relevant context across large unstructured collections.',
        'Added CodeRabbit reviews and GitHub branch protection for reliable development.',
      ],
      tags: ['RAG', 'Vector Search', 'Neon Postgres', 'Drizzle ORM', 'Vercel Workflows'],
      links: [{ label: 'GitHub', url: 'https://github.com/BiswasAvijit/YtHelper' }],
      featured: true,
    },
  ],

  codingProfiles: [
    {
      platform: 'LeetCode',
      handle: 'AVIJIT_BISWAS',
      url: 'https://leetcode.com/u/AVIJIT_BISWAS',
      rating: '2167',
      rank: 'Guardian',
      highlights: ['1,150+ problems solved', '700+ day streak'],
      color: '#FFA116',
    },
    {
      platform: 'Codeforces',
      handle: 'Avijit',
      url: 'https://codeforces.com/profile/Avijit',
      rating: null,
      rank: 'Expert',
      highlights: ['1,100+ problems solved', '365+ day streak'],
      color: '#3B82F6',
    },
    {
      platform: 'CodeChef',
      handle: 'avijit001',
      url: 'https://www.codechef.com/users/avijit001',
      rating: '2226',
      rank: '6 Star',
      highlights: ['Max rating 2226'],
      color: '#B45309',
    },
    {
      platform: 'AtCoder',
      handle: 'AVIJIT_BISWAS',
      url: 'https://atcoder.jp/users/AVIJIT_BISWAS',
      rating: '1121',
      rank: 'Green',
      highlights: ['Max rating 1121'],
      color: '#22C55E',
    },
    {
      platform: 'GeeksforGeeks',
      handle: 'avijitbisv15a',
      url: 'https://www.geeksforgeeks.org/user/avijitbisv15a',
      rating: null,
      rank: 'World Rank 334',
      highlights: [],
      color: '#2F8D46',
    },
    {
      platform: 'VJudge',
      handle: 'AVIJIT_BISWAS_',
      url: 'https://vjudge.net/user/AVIJIT_BISWAS_',
      rating: null,
      rank: null,
      highlights: ['700+ problems solved'],
      color: '#94A3B8',
    },
  ],

  achievements: [
    { title: 'Trilogy Codenation 2024 qualifier', detail: 'All India Rank 18' },
    {
      title: 'Meta Hacker Cup 2024',
      detail: 'World rank 2767',
      url: 'https://www.facebook.com/codingcompetitions/hacker-cup/2024/certificate/831227331821251',
    },
    { title: 'TCS CodeVita', detail: 'Round 2 qualifier' },
    {
      title: 'SII Scholarship — Ministry of Education, Govt. of India',
      detail: 'Full coverage of education costs (up to $9,500) for the entire B.Tech program',
    },
    { title: 'IIITJ Lockout Contest', detail: 'Quarterfinalist' },
    { title: 'Mentor @ The Programming Club, IIITDMJ', detail: 'Guided 25 students in DSA and problem solving' },
    { title: '4,000+ problems solved', detail: 'Across competitive programming platforms' },
    { title: 'NPTEL Competitive Programming', detail: 'Scored 81%' },
  ],

  skills: [
    {
      group: 'Languages',
      items: ['C', 'C++', 'Python', 'JavaScript', 'HTML', 'CSS'],
    },
    {
      group: 'Web & Backend',
      items: ['React', 'Node.js', 'Express.js', 'Tailwind CSS', 'DaisyUI', 'React Native'],
    },
    {
      group: 'Databases',
      items: ['MongoDB', 'MySQL', 'NoSQL', 'PostgreSQL', 'Neon', 'Drizzle ORM'],
    },
    {
      group: 'AI / ML',
      items: ['Machine Learning', 'Computer Vision', 'LLMs', 'LangChain', 'LangGraph', 'RAG', 'LoRA', 'Vector Search'],
    },
    {
      group: 'Cloud & DevOps',
      items: ['AWS', 'Cloud', 'Linux', 'Git', 'GitHub', 'Vercel Workflows'],
    },
    {
      group: 'Core CS',
      items: ['Data Structures & Algorithms', 'Competitive Programming', 'OOP', 'Problem Solving'],
    },
  ],
};
