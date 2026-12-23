export interface ProjectTechIcon {
  name: string;
  icon: string;
}

export interface ProjectGalleryShot {
  src: string;
  alt: string;
  caption: string;
  position?: string;
}

export interface BookProject {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  accent: string;
  detailTheme: 'paper' | 'sand' | 'optic' | 'night' | 'ice' | 'moss';
  summary: string;
  features: string[];
  tech: ProjectTechIcon[];
  techNote?: string;
  roleAchievement: string;
  actionLabel: 'Live Demo' | 'View Source Code';
  actionUrl: string;
  logo: string;
  logoAlt: string;
  coverShot: ProjectGalleryShot;
  gallery: ProjectGalleryShot[];
  unverifiedNote?: string;
  specs: [string, string][];
}

export const PORTFOLIO_OWNER = {
  name: 'MANIKANDAN S',
  title: 'Full-Stack Developer',
  edition: 'Selected Projects',
  year: '2026 Edition',
  portrait: '/about-portrait.webp',
  portraitAlt: 'Portrait of Manikandan S',
  signOff: 'Designed & Developed by Manikandan S',
} as const;

export const BOOK_PROJECTS: BookProject[] = [
  {
    id: 'hostel-management',
    number: '01 / 05',
    title: 'RRASE Hostel Management System',
    shortTitle: 'RRASE Hostel Management',
    category: 'Campus Operations & Vision',
    accent: '#334C68',
    detailTheme: 'ice',
    summary:
      'Digital hostel operations with face-based attendance, room assignments and student management.',
    features: [
      'Face recognition attendance & mess verification',
      'Room allocation, transfers & searchable student picker',
      'Automated daily mess eligibility tracking',
      'Maintenance tickets, inventory, leave & gate passes',
    ],
    tech: [
      { name: 'React', icon: '/projects/icons/react.svg' },
      { name: 'Vite', icon: '/projects/icons/vite.svg' },
      { name: 'FastAPI', icon: '/projects/icons/fastapi.svg' },
      { name: 'SQLAlchemy', icon: '/projects/icons/sqlalchemy.svg' },
      { name: 'PostgreSQL', icon: '/projects/icons/postgresql.svg' },
      { name: 'SQLite', icon: '/projects/icons/sqlite.svg' },
      { name: 'OpenCV', icon: '/projects/icons/opencv.svg' },
    ],
    techNote:
      'Repository uses React, Vite, FastAPI, SQLAlchemy, and InsightFace/OpenCV (initial resume prototype used Flask, DeepFace, and SQLite).',
    roleAchievement: 'First prize, Rs. 5,000, GCICI Project Expo, SRM KTR (Sep 2026)',
    actionLabel: 'Live Demo',
    actionUrl: 'https://rrase-hostel.vercel.app/',
    logo: '/projects/hostel/logo.svg',
    logoAlt: 'RRASE Hostel Management System monogram',
    coverShot: {
      src: '/projects/hostel/cover.webp',
      alt: 'RRASE Hostel Management System residence landing walkthrough',
      caption: 'Campus residence portal and 238-frame architectural walkthrough',
      position: '50% 42%',
    },
    gallery: [
      {
        src: '/projects/hostel/detail-01.webp',
        alt: 'Boys Hostel and Girls Hostel dedicated residence portal cards',
        caption: 'Dedicated Boys and Girls residence portals with feature badges',
        position: '50% 35%',
      },
      {
        src: '/projects/hostel/detail-02.webp',
        alt: 'Safe Connected Hostel Living showcase covering AI Face Attendance, Automated Mess Dining, and Rooms',
        caption: 'AI face attendance, automated mess verification, and room/pass governance',
        position: '50% 45%',
      },
    ],
    unverifiedNote:
      'Internal admin dashboard, live face-kiosk, room grid, and maintenance consoles are behind portal authentication on the live deployment.',
    specs: [
      ['Primary Scope', 'Boys & Girls hostel operations'],
      ['Auth & Identity', 'Register-number identity & role portals'],
      ['Face Engine', 'InsightFace / ONNX Runtime / OpenCV'],
      ['Award', '1st Prize (Rs. 5,000) · SRM KTR'],
    ],
  },
  {
    id: 'naam-uzhavan',
    number: '02 / 05',
    title: 'Naam-Uzhavan',
    shortTitle: 'Naam-Uzhavan',
    category: 'Agri-Tech AI & Voice',
    accent: '#42684C',
    detailTheme: 'moss',
    summary: 'Tamil farming assistant supporting voice, text and crop photo input.',
    features: [
      'Bilingual Tamil & English agricultural AI chat',
      'Crop photo analysis for pest & disease guidance',
      'Real-time Gemini Live two-way voice over WebSockets',
      'Open-Meteo forecasts, Web Push alerts & govt. schemes',
    ],
    tech: [
      { name: 'React', icon: '/projects/icons/react.svg' },
      { name: 'TypeScript', icon: '/projects/icons/typescript.svg' },
      { name: 'Tailwind CSS', icon: '/projects/icons/tailwind.svg' },
      { name: 'Vite', icon: '/projects/icons/vite.svg' },
      { name: 'FastAPI', icon: '/projects/icons/fastapi.svg' },
      { name: 'Gemini API', icon: '/projects/icons/gemini.svg' },
      { name: 'Open-Meteo', icon: '/projects/icons/openmeteo.svg' },
      { name: 'SQLite', icon: '/projects/icons/sqlite.svg' },
    ],
    techNote:
      'Built with React 19, TypeScript, Tailwind CSS v4, FastAPI, SQLAlchemy/SQLite, Google GenAI SDK (Gemini + Gemini Live), and Open-Meteo.',
    roleAchievement:
      'Team captain, BRAIN2BRAND (5 members). 137 automated tests passed (76 frontend, 59 backend, 2 E2E).',
    actionLabel: 'View Source Code',
    actionUrl: 'https://github.com/manikandan794/Naam-Uzhavan',
    logo: '/projects/naam-uzhavan/logo.webp',
    logoAlt: 'Naam-Uzhavan official agricultural emblem',
    coverShot: {
      src: '/projects/naam-uzhavan/cover.webp',
      alt: 'Naam-Uzhavan Tamil AI farming chatbot workspace with agricultural background',
      caption: 'Tamil AI assistant workspace with voice, camera, and text input',
      position: '50% 45%',
    },
    gallery: [
      {
        src: '/projects/naam-uzhavan/detail-01.webp',
        alt: 'Naam-Uzhavan smart weather intelligence view for Chennai powered by Open-Meteo',
        caption: 'Smart Farm Weather Intelligence backed by Open-Meteo & Web Push',
        position: '50% 30%',
      },
      {
        src: '/projects/naam-uzhavan/detail-02.webp',
        alt: 'Naam-Uzhavan government schemes discovery carousel in Tamil',
        caption: 'Government schemes discovery module across TN & Central welfare programs',
        position: '50% 40%',
      },
    ],
    specs: [
      ['Leadership', 'Team Captain · BRAIN2BRAND (5 members)'],
      ['Voice Pipeline', 'Gemini Live WebSockets + STT/TTS fallback'],
      ['Weather Data', 'Open-Meteo REST API & IST Web Push'],
      ['Verification', '137 tests reported passed (76 FE / 59 BE / 2 E2E)'],
    ],
  },
  {
    id: 'study-coding-assistant',
    number: '03 / 05',
    title: 'AI Study & Coding Assistant',
    shortTitle: 'AI Study & Coding Assistant',
    category: 'EdTech & Document AI',
    accent: '#62568B',
    detailTheme: 'optic',
    summary: 'AI study assistant focused on PDF study material and coding help.',
    features: [
      'Server-side PDF upload & pypdf text extraction',
      'AI Tutor, Quiz Generator & Exam Intelligence',
      'Coding Mentor workspace & Study Planner',
      'Per-account progress, streaks & study settings',
    ],
    tech: [
      { name: 'Python', icon: '/projects/icons/python.svg' },
      { name: 'Flask', icon: '/projects/icons/flask.svg' },
      { name: 'SQLAlchemy', icon: '/projects/icons/sqlalchemy.svg' },
      { name: 'SQLite', icon: '/projects/icons/sqlite.svg' },
      { name: 'Gemini API', icon: '/projects/icons/gemini.svg' },
      { name: 'JavaScript', icon: '/projects/icons/javascript.svg' },
    ],
    techNote:
      'Verified repository runs Flask 3, Flask-SQLAlchemy, pypdf, and google-genai behind server-side session auth on Render (Gunicorn).',
    roleAchievement: 'Full-stack web application deployed on Render (no award or test count claimed).',
    actionLabel: 'Live Demo',
    actionUrl: 'https://ai-study-coding-assistant.onrender.com/',
    logo: '/projects/study-assistant/logo.svg',
    logoAlt: 'AI Study & Coding Assistant monogram mark',
    coverShot: {
      src: '/projects/study-assistant/cover.webp',
      alt: 'AI Study & Coding Assistant signature overview and sign-in screen',
      caption: 'Annotated textbook workflow & authenticated study portal on Render',
      position: '50% 45%',
    },
    gallery: [
      {
        src: '/projects/study-assistant/detail-01.webp',
        alt: 'AI Study & Coding Assistant registration screen for starting a study plan',
        caption: 'Account onboarding shell protecting per-user PDFs, quizzes & streaks',
        position: '50% 45%',
      },
    ],
    unverifiedNote:
      'PDF upload, generated notes, and coding workspace tabs sit inside the authenticated app shell on Render; screenshots here show only verified unauthenticated views without private student documents.',
    specs: [
      ['Backend Proxy', 'Flask + Gunicorn protecting Gemini API keys'],
      ['PDF Parsing', 'pypdf server-side extraction per account'],
      ['Persistence', 'SQLAlchemy + SQLite (9 relational models)'],
      ['Hosting', 'Render web service deployment'],
    ],
  },
  {
    id: 'rrase-college-chatbot',
    number: '04 / 05',
    title: 'RRASE College AI Chatbot',
    shortTitle: 'RRASE College AI Chatbot',
    category: 'RAG & Institutional AI',
    accent: '#326A70',
    detailTheme: 'sand',
    summary: 'College information assistant for student enquiries.',
    features: [
      'Database & FAQ-first lookup before RAG fallback',
      'PDF ingestion & ChromaDB persistent vector store',
      'Website crawl & human-review approval queue',
      'JWT authentication with Student / Faculty / Admin / Principal RBAC',
    ],
    tech: [
      { name: 'Python', icon: '/projects/icons/python.svg' },
      { name: 'FastAPI', icon: '/projects/icons/fastapi.svg' },
      { name: 'PostgreSQL', icon: '/projects/icons/postgresql.svg' },
      { name: 'ChromaDB', icon: '/projects/icons/chromadb.svg' },
      { name: 'Ollama', icon: '/projects/icons/ollama.svg' },
      { name: 'Gemini API', icon: '/projects/icons/gemini.svg' },
      { name: 'Bootstrap', icon: '/projects/icons/bootstrap.svg' },
      { name: 'JavaScript', icon: '/projects/icons/javascript.svg' },
    ],
    techNote:
      'Verified repository pairs a Bootstrap 5 + Vanilla JS frontend with FastAPI, SQLAlchemy, Alembic, PostgreSQL, ChromaDB, Ollama primary, and Gemini fallback.',
    roleAchievement: 'Institutional RAG platform · 14 offline RBAC, chunking & pipeline tests documented.',
    actionLabel: 'View Source Code',
    actionUrl: 'https://github.com/manikandan794/RRASE-BOT',
    logo: '/projects/rrase-bot/logo.svg',
    logoAlt: 'RRASE College AI Chatbot emblem',
    coverShot: {
      src: '/projects/rrase-bot/cover.webp',
      alt: 'RRASE College AI Assistant interactive chat interface with prompt chips',
      caption: 'Grounded student enquiry chat interface with verified prompt chips',
      position: '50% 42%',
    },
    gallery: [
      {
        src: '/projects/rrase-bot/detail-01.webp',
        alt: 'RRASE College AI Assistant landing architecture and security cards',
        caption: 'Platform architecture overview: FastAPI, RBAC, and verified AI answers',
        position: '50% 35%',
      },
      {
        src: '/projects/rrase-bot/detail-02.webp',
        alt: 'RRASE College AI Assistant project status, implemented features and design principles page',
        caption: 'Implemented RAG review queue, role dashboards & design safeguards',
        position: '50% 30%',
      },
    ],
    specs: [
      ['AI Chain', 'Ollama (primary) -> Gemini (optional fallback)'],
      ['Grounding Gate', 'DB/FAQ check + admin-approved knowledge only'],
      ['Access Control', 'JWT + bcrypt across 4 institutional roles'],
      ['Automated Suite', '14 offline tests covering RBAC & RAG flow'],
    ],
  },
  {
    id: 'pathpilot-ai',
    number: '05 / 05',
    title: 'PathPilot AI',
    shortTitle: 'PathPilot AI',
    category: 'Career & Learning Platform',
    accent: '#465A91',
    detailTheme: 'night',
    summary:
      'Career planning assistant with personalized learning paths and skill-gap identification.',
    features: [
      'Skill-gap analysis against role benchmarks',
      'Personalized 8-domain learning roadmap & code sandbox',
      'Progress tracking, adaptive quizzes & mock interviews',
      'Employee cross-domain career progression & admin tracking',
    ],
    tech: [
      { name: 'React', icon: '/projects/icons/react.svg' },
      { name: 'TypeScript', icon: '/projects/icons/typescript.svg' },
      { name: 'Tailwind CSS', icon: '/projects/icons/tailwind.svg' },
      { name: 'Node.js', icon: '/projects/icons/nodejs.svg' },
      { name: 'FastAPI', icon: '/projects/icons/fastapi.svg' },
      { name: 'PostgreSQL', icon: '/projects/icons/postgresql.svg' },
      { name: 'Gemini API', icon: '/projects/icons/gemini.svg' },
      { name: 'Ollama', icon: '/projects/icons/ollama.svg' },
    ],
    techNote:
      'Deployed Vercel build runs React 18, TypeScript, Tailwind CSS, Express/Node.js with Gemini/Ollama/deterministic fallback; resume documents the React, FastAPI & PostgreSQL edition.',
    roleAchievement:
      'Second place, Rs. 1,000, B.S. Abdur Rahman Crescent Institute of Science and Technology.',
    actionLabel: 'Live Demo',
    actionUrl: 'https://path-pilot-ai-pink.vercel.app/',
    logo: '/projects/pathpilot/logo.svg',
    logoAlt: 'PathPilot AI compass emblem',
    coverShot: {
      src: '/projects/pathpilot/cover.webp',
      alt: 'PathPilot AI hero landing screen with 299-frame scroll architecture',
      caption: 'PathPilot.AI hero landing connecting learning, career & employee growth',
      position: '50% 40%',
    },
    gallery: [
      {
        src: '/projects/pathpilot/detail-01.webp',
        alt: 'PathPilot AI Student Hub Model A structured curriculum and TypeScript code sandbox',
        caption: 'Model A: 8 learning domains, ordered curriculum & interactive sandbox',
        position: '50% 35%',
      },
      {
        src: '/projects/pathpilot/detail-02.webp',
        alt: 'PathPilot AI Model B career accelerator skill-gap analysis and job readiness score',
        caption: 'Model B: Career Accelerator skill-gap engine & readiness score',
        position: '50% 30%',
      },
    ],
    specs: [
      ['Student Models', 'Scratch-to-Advanced + Job-Ready Accelerator'],
      ['AI Resilience', 'Gemini Cloud -> Ollama Local -> Deterministic'],
      ['Employee Portal', 'Growth, cross-domain switch & hybrid paths'],
      ['Award', '2nd Place (Rs. 1,000) · Crescent Institute'],
    ],
  },
];
