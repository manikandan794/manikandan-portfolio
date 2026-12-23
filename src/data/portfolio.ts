import type { EliasBook, EliasLetter, EliasNavItem, EliasSocialLink } from '@/components/ui/elias-author-hero'
import { SOCIAL_LINKS } from './socialLinks'

export interface PortfolioNavSection {
  id: string
  index: string
  label: string
  href: string
}

export interface ProjectItem {
  id: string
  number: string
  title: string
  category: 'Full-Stack' | 'Frontend' | 'Systems' | 'AI & Tooling'
  year: string
  tagline: string
  description: string
  highlights: string[]
  stack: string[]
  liveUrl?: string
  repoUrl?: string
}

export interface CertificateItem {
  id: string
  number: string
  title: string
  issuer: string
  issued: string
  credentialId: string
  focus: string[]
  verifyUrl?: string
}

export interface AchievementItem {
  id: string
  number: string
  year: string
  title: string
  context: string
  metric: string
  description: string
}

export const introName = 'MANIKANDAN S'
export const fullName = 'MANIKANDAN S'

const [introFirst, ...introRest] = introName.split(' ')
const introLast = introRest.join(' ')

export const PORTFOLIO_SECTIONS: PortfolioNavSection[] = [
  { id: 'top', index: '01', label: 'Home', href: '#top' },
  { id: 'about', index: '02', label: 'About', href: '#about' },
  { id: 'projects', index: '03', label: 'Projects', href: '#projects' },
  { id: 'achievements', index: '04', label: 'Achievements', href: '#achievements' },
  { id: 'skills', index: '05', label: 'Skills', href: '#skills' },
  { id: 'certificates', index: '06', label: 'Certificates', href: '#certificates' },
  { id: 'education', index: '07', label: 'Education', href: '#education' },
  { id: 'contact', index: '08', label: 'Contact', href: '#contact' },
]

export const HERO_CONFIG = {
  brand: { name: fullName, href: '#top' },
  navLinks: {
    left: [
      { label: 'Home', href: '#top', active: true },
      { label: 'About', href: '#about' },
    ] satisfies EliasNavItem[],
    right: [
      { label: 'Projects', href: '#projects' },
      { label: 'Credentials', href: '#certificates' },
    ] satisfies EliasNavItem[],
  },
  navCta: { label: 'Contact', href: '#contact' },
  navStatus: { label: 'Portfolio', detail: 'Available for roles' },
  name: { first: 'Mani', last: 'Kandan S' },
  splashName: { first: introFirst, last: introLast },
  fullName,
  intro: {
    roles: ['Software Engineer', 'Full-Stack Builder', 'UI Craftsman'],
    headline: ['Software built with', 'clarity, speed,', 'and real craft.'],
    description:
      'Designing and engineering resilient web applications, thoughtful interfaces, and practical software systems from idea to production.',
  },
  portrait: {
    src: '/mani-hero.webp',
    alt: `Portrait of ${fullName}`,
    width: 1122,
    height: 1402,
  },
  books: [
    {
      label: 'Volume 01',
      title: 'Systems & Craft',
      coverLines: ['Systems', 'Built to', 'Endure'],
      topics: ['Architecture', 'TypeScript'],
      art: 'sunrise',
      colors: { cover: '#171412', type: '#f6f4f0', spine: '#ff4829' },
      chapter: 'Case Study 01',
      chapterTitle: 'Resilient Web Architecture',
      text: 'Predictable state, strict TypeScript boundaries, and fast initial renders turn complex workflows into calm software.',
    },
    {
      label: 'Volume 02',
      title: 'Interface Motion',
      coverLines: ['Tactile', 'Motion', 'UI'],
      topics: ['React', 'Motion'],
      art: 'lamp',
      colors: { cover: '#1e2c24', type: '#f6f4f0', spine: '#ff4829' },
      chapter: 'Case Study 02',
      chapterTitle: 'Tactile Editorial UI',
      text: 'Motion should explain hierarchy and physics—never delay the reader from reaching the action they came for.',
    },
    {
      label: 'Volume 03',
      title: 'API Foundations',
      coverLines: ['Clean', 'APIs &', 'Data'],
      topics: ['Node.js', 'PostgreSQL'],
      art: 'path',
      colors: { cover: '#262033', type: '#f6f4f0', spine: '#ff4829' },
      chapter: 'Case Study 03',
      chapterTitle: 'End-to-End Type Safety',
      text: 'Schemas shared between database, API layer, and client eliminate entire classes of runtime surprises.',
    },
    {
      label: 'Volume 04',
      title: 'Daily Shipping',
      coverLines: ['Daily', 'Craft &', 'Ship'],
      topics: ['Testing', 'Tooling'],
      art: 'days',
      colors: { cover: '#1b2833', type: '#f6f4f0', spine: '#ff4829' },
      chapter: 'Case Study 04',
      chapterTitle: 'Discipline in Every Commit',
      text: 'Accessible markup, automated checks, and measurable performance budgets keep products healthy as they grow.',
    },
  ] satisfies EliasBook[],
  bookCard: {
    href: '#projects',
    open: 'Open',
    close: 'Close and show the next volume',
    folio: '01',
  },
  letter: {
    eyebrow: 'Note to tomorrow',
    greeting: 'Dear tomorrow,',
    stamp: 'Ready\nto ship',
    postmark: fullName,
    seal: 'MS',
    sealing: 'Sealed for the next build',
    counter: `${fullName} · Note`,
    messages: [
      'Every product starts as a blank sheet. Keep the architecture simple, the interface honest, and the latency invisible.',
      'Write code that the next engineer enjoys reading at midnight—clear types, small functions, and zero guesswork.',
      'Sweat the quiet details: keyboard focus, reduced-motion respect, crisp typography, and resilient error recovery.',
      'Ship early, measure honestly, and keep learning something new with every release that reaches real users.',
    ],
  } satisfies EliasLetter,
  socialLinks: SOCIAL_LINKS satisfies EliasSocialLink[],
}

export const ABOUT_CONTENT = {
  eyebrow: '02 — About Me',
  heading: 'Engineering thoughtful software with editorial discipline.',
  lead: `I am ${fullName}, a developer focused on building modern web applications that balance clean systems architecture with responsive, human-centered interfaces.`,
  paragraphs: [
    'Across full-stack product work and frontend craft, I care deeply about how software feels in the first three seconds—fast loading, readable typography, accessible controls, and dependable state management.',
    'From interactive React interfaces and TypeScript design systems to structured backend APIs, every build is shaped for maintainability, clarity, and real-world speed.',
  ],
  facts: [
    { label: 'Name', value: fullName },
    { label: 'Primary Focus', value: 'Full-Stack Web & UI Engineering' },
    { label: 'Core Stack', value: 'React, TypeScript, Tailwind CSS, Node.js' },
    { label: 'Availability', value: 'Open to Software Engineering Roles' },
  ],
  pillars: [
    {
      number: '01',
      title: 'Frontend Architecture',
      detail: 'Component systems with React 19, TypeScript, Tailwind CSS v4, shadcn/ui, and purposeful motion.',
    },
    {
      number: '02',
      title: 'Backend & APIs',
      detail: 'Structured REST/RPC services, relational data modeling, authentication, and clean validation.',
    },
    {
      number: '03',
      title: 'Quality & Accessibility',
      detail: 'Semantic HTML, WCAG-friendly keyboard navigation, automated builds, and Core Web Vitals tuning.',
    },
  ],
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'project-01',
    number: '01',
    title: 'Editorial Portfolio System',
    category: 'Frontend',
    year: '2026',
    tagline: 'Interactive hardcover showcase with custom ink-spotlight shader masks',
    description:
      'Built a high-craft portfolio architecture featuring SVG duotone filters, hardware-accelerated motion reveals, 3D book interactions, and accessible scrollspy navigation.',
    highlights: [
      'Custom SVG feColorMatrix & feMorphology spotlight layer',
      'Reduced-motion compliant animation choreography',
      'Sub-second Vite + Tailwind CSS v4 production bundle',
    ],
    stack: ['React 19', 'TypeScript', 'Tailwind v4', 'Motion', 'shadcn/ui'],
    liveUrl: '#top',
    repoUrl: 'https://github.com/',
  },
  {
    id: 'project-02',
    number: '02',
    title: 'Realtime Workspace & Task Hub',
    category: 'Full-Stack',
    year: '2025',
    tagline: 'Collaborative project tracker with optimistic updates and keyboard command palette',
    description:
      'End-to-end task workspace designed for fast triage, role-based access control, and structured audit trails across distributed engineering teams.',
    highlights: [
      'Optimistic UI mutations with automatic rollback on failure',
      'Accessible keyboard-first filtering and inline editing',
      'Typed API contracts shared between client and server',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST API'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com/',
  },
  {
    id: 'project-03',
    number: '03',
    title: 'Developer CLI & Build Pipeline',
    category: 'Systems',
    year: '2025',
    tagline: 'Zero-config project scaffolding and schema validation toolkit',
    description:
      'Command-line utility that automates workspace verification, environment checks, and typed code generation for multi-package repositories.',
    highlights: [
      'Deterministic config verification before CI execution',
      'Parallel task runner with clear terminal diagnostics',
      'Zero external runtime overhead in generated builds',
    ],
    stack: ['TypeScript', 'Node.js', 'Vite', 'Shell'],
    repoUrl: 'https://github.com/',
  },
  {
    id: 'project-04',
    number: '04',
    title: 'Document Intelligence Assistant',
    category: 'AI & Tooling',
    year: '2025',
    tagline: 'Structured extraction pipeline turning unstructured documents into cited summaries',
    description:
      'Interactive review interface pairing source document excerpts with schema-validated structured outputs and confidence indicators.',
    highlights: [
      'Side-by-side citation provenance highlighting',
      'Strict JSON schema validation with retry handling',
      'Exportable CSV and JSON datasets',
    ],
    stack: ['Python', 'TypeScript', 'React', 'Tailwind CSS'],
    repoUrl: 'https://github.com/',
  },
]

export const CERTIFICATES_DATA: CertificateItem[] = [
  {
    id: 'cert-01',
    number: '01',
    title: 'Full-Stack Web Development Specialization',
    issuer: 'Modern Web Engineering Program',
    issued: '2025',
    credentialId: 'CRED-FS-2025',
    focus: ['React', 'TypeScript', 'APIs', 'Databases'],
    verifyUrl: '#certificates',
  },
  {
    id: 'cert-02',
    number: '02',
    title: 'Cloud & DevOps Foundations',
    issuer: 'Cloud Infrastructure & Deployment Track',
    issued: '2025',
    credentialId: 'CRED-CLD-2025',
    focus: ['Cloud Architecture', 'CI/CD', 'Containers'],
    verifyUrl: '#certificates',
  },
  {
    id: 'cert-03',
    number: '03',
    title: 'Algorithms & Data Structures',
    issuer: 'Computer Science Core Track',
    issued: '2024',
    credentialId: 'CRED-DSA-2024',
    focus: ['Problem Solving', 'Graph Theory', 'Dynamic Programming'],
    verifyUrl: '#certificates',
  },
  {
    id: 'cert-04',
    number: '04',
    title: 'UI Design & Web Accessibility',
    issuer: 'Design Systems & WCAG Engineering',
    issued: '2024',
    credentialId: 'CRED-A11Y-2024',
    focus: ['WCAG 2.2', 'Semantic HTML', 'Design Systems'],
    verifyUrl: '#certificates',
  },
]

export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    id: 'ach-01',
    number: '01',
    year: '2025',
    title: 'Hackathon Finalist & Product Build Award',
    context: 'Engineering Innovation Challenge',
    metric: 'Top Finalist',
    description:
      'Designed and shipped a working full-stack prototype under 24 hours, recognized for interface clarity and technical reliability.',
  },
  {
    id: 'ach-02',
    number: '02',
    year: '2025',
    title: 'Open-Source & Community Contributions',
    context: 'Web Tooling & UI Libraries',
    metric: 'Active Builder',
    description:
      'Contributed bug fixes, TypeScript type improvements, and documentation updates across modern frontend developer tooling.',
  },
  {
    id: 'ach-03',
    number: '03',
    year: '2024',
    title: 'Academic & Technical Excellence',
    context: 'Computer Science & Engineering',
    metric: 'Distinction',
    description:
      'Consistently recognized for project execution, software engineering coursework, and peer technical mentorship.',
  },
  {
    id: 'ach-04',
    number: '04',
    year: '2024',
    title: 'Competitive Programming Milestone',
    context: 'Algorithmic Problem Solving',
    metric: '250+ Solved',
    description:
      'Built strong fundamentals across trees, graphs, dynamic programming, and time-space complexity optimization.',
  },
]

export const CONTACT_CONTENT = {
  eyebrow: '08 — Contact Me',
  heading: 'Let us build something dependable together.',
  description:
    'Whether you are hiring for a software engineering role, collaborating on a product, or reviewing my work, send a note directly below.',
  email: 'manimuki143kc@gmail.com',
  location: 'India · Open to Remote & Relocation',
  availability: 'Available for full-time roles & select collaborations',
}
