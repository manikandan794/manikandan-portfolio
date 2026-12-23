export interface EducationCertificateDoc {
  id: string
  title: string
  subtitle: string
  issueDate: string
  previewImage: string
  downloadUrl: string
  downloadName: string
  verifyUrl?: string
  credentialId?: string
}

export interface EducationOfferPreview {
  title: string
  subtitle: string
  redactionNotice: string
  pages: Array<{ label: string; image: string; alt: string }>
  downloadPdfUrl: string
  downloadPdfName: string
}

export interface SchoolResultCard {
  id: 'sslc' | 'hsc'
  standard: string
  boardTag: string
  year: string
  percentage: number
  decimals: number
}

export interface TimelineMilestoneItem {
  label: string
  statusLabel: string
  state: 'completed' | 'current' | 'upcoming' | 'scheduled'
}

export interface TechSkillBadge {
  name: string
  icon: string
}

export interface EducationMilestone {
  id: 'school' | 'engineering' | 'nxtwave' | 'qspiders'
  step: '01' | '02' | '03' | '04'
  shortTitle: string
  platformSubtitle: string
  category: string
  institution: string
  qualification: string
  department?: string
  university?: string
  period: string
  location?: string
  role?: string
  statusBadge: string
  description: string
  schoolResults?: SchoolResultCard[]
  cgpaMetric?: { value: number; scale: number; label: string }
  progressTimeline?: TimelineMilestoneItem[]
  techSkills?: TechSkillBadge[]
  focusTags: string[]
  asset: {
    src: string
    alt: string
    kind: 'framed-photo' | 'logo'
    aspect: number
  }
  certificates?: EducationCertificateDoc[]
  offerLetter?: EducationOfferPreview
  honestyNote?: string
}

// Configurable academic percentages until updated/confirmed
export const SCHOOL_RESULTS_CONFIG: SchoolResultCard[] = [
  {
    id: 'sslc',
    standard: '10th Standard',
    boardTag: 'SSLC',
    year: '2022',
    percentage: 78,
    decimals: 0,
  },
  {
    id: 'hsc',
    standard: '12th Standard',
    boardTag: 'HSC',
    year: '2024',
    percentage: 81,
    decimals: 0,
  },
]

export const VERIFIED_ENGINEERING_CGPA = 9.13

export const EDUCATION_MILESTONES: EducationMilestone[] = [
  {
    id: 'school',
    step: '01',
    shortTitle: 'Pallivasal School',
    platformSubtitle: 'SSLC 2022 · HSC 2024',
    category: 'School Education',
    institution: 'Pallivasal Higher Secondary School',
    qualification: 'SSLC (10th) & HSC (12th)',
    period: '2022 – 2024',
    location: 'Mudukulathur, Tamil Nadu',
    statusBadge: 'Academic Foundation',
    description:
      'My school education established the foundation for my academic journey, developing my interest in technology, logical thinking and practical problem-solving.',
    schoolResults: SCHOOL_RESULTS_CONFIG,
    focusTags: ['Logical Thinking', 'Technology Interest', 'Problem Solving', 'Mathematics'],
    asset: {
      src: '/education/school-logo.png',
      alt: 'Pallivasal Higher Secondary School campus building with signage',
      kind: 'framed-photo',
      aspect: 770 / 516,
    },
  },
  {
    id: 'engineering',
    step: '02',
    shortTitle: 'RRASE College',
    platformSubtitle: '2024–2028 · Pursuing',
    category: 'Engineering Education',
    institution: 'RRASE College of Engineering',
    qualification: 'Bachelor of Engineering',
    department: 'Electronics and Communication Engineering',
    university: 'Anna University',
    period: '2024–2028',
    location: 'Padappai, Chennai',
    role: 'ECE Department Secretary',
    statusBadge: 'Currently Pursuing',
    cgpaMetric: {
      value: VERIFIED_ENGINEERING_CGPA,
      scale: 10,
      label: 'Current Verified CGPA',
    },
    description:
      'Currently pursuing Electronics and Communication Engineering while actively exploring software development, AI-assisted applications, technical competitions and project exhibitions.',
    focusTags: [
      'Electronics & Communication',
      'Software Development',
      'AI-Assisted Applications',
      'Project Exhibitions',
      'ECE Department Secretary',
    ],
    asset: {
      src: '/education/rrase-logo.jpg',
      alt: 'RRASE College of Engineering official emblem logo',
      kind: 'logo',
      aspect: 1,
    },
  },
  {
    id: 'nxtwave',
    step: '03',
    shortTitle: 'NxtWave Academy',
    platformSubtitle: '3rd Growth Cycle · Ongoing',
    category: 'Professional Technical Learning',
    institution: 'NxtWave Academy',
    qualification: 'CCBP 4.0',
    period: '3rd Growth Cycle · Ongoing',
    statusBadge: 'Ongoing · 3rd Growth Cycle',
    description:
      'Currently pursuing the third Growth Cycle at NxtWave Academy, strengthening my programming fundamentals, database knowledge and web development skills through structured learning and coding exercises.',
    progressTimeline: [
      { label: 'Growth Cycle 01', statusLabel: 'Completed', state: 'completed' },
      { label: 'Growth Cycle 02', statusLabel: 'Completed', state: 'completed' },
      { label: 'Growth Cycle 03', statusLabel: 'Currently Pursuing', state: 'current' },
    ],
    techSkills: [
      { name: 'Python', icon: '/skills/icons/python.svg' },
      { name: 'SQL', icon: '/skills/icons/sql.svg' },
      { name: 'HTML', icon: '/skills/icons/html5.svg' },
      { name: 'CSS', icon: '/skills/icons/css3.svg' },
    ],
    focusTags: ['Python', 'SQL', 'HTML5', 'CSS3', 'Structured Coding Practice'],
    asset: {
      src: '/education/nxtwave-logo.jpg',
      alt: 'NxtWave Academy official logo',
      kind: 'logo',
      aspect: 1,
    },
    honestyNote:
      'Currently pursuing Growth Cycle 03 of CCBP 4.0; the connected certificates represent verified completed course modules.',
    certificates: [
      {
        id: 'yzmqiwafzb',
        title: 'Introduction to Databases (SQL)',
        subtitle: 'SQL querying, relational schemas & aggregations',
        issueDate: '26 September 2026',
        previewImage: '/certificates/processed/nxtwave-intro-databases-sql.webp',
        downloadUrl: '/certificates/originals/NxtWave-Introduction-to-Databases-SQL.pdf',
        downloadName: 'NxtWave-Introduction-to-Databases-SQL.pdf',
        verifyUrl: 'https://certificates.ccbp.in/academy/introduction-to-databases?id=YZMQIWAFZB',
        credentialId: 'YZMQIWAFZB',
      },
      {
        id: 'ikkkhaleyo',
        title: 'Build Your Own Responsive Website',
        subtitle: 'Bootstrap grids, Flexbox & responsive breakpoints',
        issueDate: '05 August 2026',
        previewImage: '/certificates/processed/nxtwave-responsive-website.webp',
        downloadUrl: '/certificates/originals/NxtWave-Build-Your-Own-Responsive-Website.pdf',
        downloadName: 'NxtWave-Build-Your-Own-Responsive-Website.pdf',
        verifyUrl: 'https://certificates.ccbp.in/academy/build-your-own-responsive-website?id=IKKKHALEYO',
        credentialId: 'IKKKHALEYO',
      },
      {
        id: 'xfdfnkeblb',
        title: 'Build Your Own Static Website',
        subtitle: 'Semantic HTML5, CSS3 & Bootstrap foundations',
        issueDate: '03 August 2026',
        previewImage: '/certificates/processed/nxtwave-static-website.webp',
        downloadUrl: '/certificates/originals/NxtWave-Build-Your-Own-Static-Website.pdf',
        downloadName: 'NxtWave-Build-Your-Own-Static-Website.pdf',
        verifyUrl: 'https://certificates.ccbp.in/academy/static-website?id=XFDFNKEBLB',
        credentialId: 'XFDFNKEBLB',
      },
      {
        id: 'jaxlsafgkg',
        title: 'XPM 4.0 Fundamentals',
        subtitle: 'Exponential Performance Mindset & goal discipline',
        issueDate: '07 November 2026',
        previewImage: '/certificates/processed/nxtwave-xpm-fundamentals.webp',
        downloadUrl: '/certificates/originals/NxtWave-XPM-4-0-Fundamentals.pdf',
        downloadName: 'NxtWave-XPM-4-0-Fundamentals.pdf',
        verifyUrl: 'https://certificates.ccbp.in/academy/xpm-4-0-fundamentals?id=JAXLSAFGKG',
        credentialId: 'JAXLSAFGKG',
      },
    ],
  },
  {
    id: 'qspiders',
    step: '04',
    shortTitle: 'QSpiders',
    platformSubtitle: 'Selected · Training from 7th Semester',
    category: 'Professional Training',
    institution: 'QSpiders',
    qualification: 'Professional Software Training Opportunity',
    period: 'Commencement: 7th Semester',
    statusBadge: 'Selected for Training',
    description:
      'Selected for professional training at QSpiders, expected to commence during my seventh semester. This opportunity will help me strengthen practical software development skills, technical knowledge and industry readiness.',
    progressTimeline: [
      { label: 'Selection', statusLabel: 'Completed', state: 'completed' },
      { label: 'Training', statusLabel: 'Upcoming', state: 'upcoming' },
      { label: 'Training commencement', statusLabel: '7th Semester', state: 'scheduled' },
    ],
    focusTags: ['Industry Readiness', 'Software Development', 'Practical Engineering', 'Training Track'],
    asset: {
      src: '/education/qspiders-logo.jpg',
      alt: 'QSpiders Campus official logo',
      kind: 'logo',
      aspect: 690 / 390,
    },
    honestyNote:
      'Represents selection for upcoming professional training starting in 7th semester — not employment, an internship, or completed training.',
    offerLetter: {
      title: 'QSpiders CampusConnect — Training Offer Letter (Redacted)',
      subtitle: 'Selected for training · Expected commencement: 7th Semester (2028 Passing Out Batch)',
      redactionNotice:
        'Public-safe redacted preview: personal contact details, street addresses, signatures, corporate seals, and consent lines were permanently removed from the underlying image.',
      pages: [
        {
          label: 'Page 1 · Offer & Terms',
          image: '/education/qspiders-offer-p1.webp',
          alt: 'Redacted page 1 of QSpiders training offer letter',
        },
        {
          label: 'Page 2 · Program Overview',
          image: '/education/qspiders-offer-p2.webp',
          alt: 'Redacted page 2 of QSpiders training offer letter',
        },
      ],
      downloadPdfUrl: '/education/Manikandan_QSpiders_Offer_Redacted.pdf',
      downloadPdfName: 'Manikandan_QSpiders_Offer_Redacted.pdf',
    },
  },
]
