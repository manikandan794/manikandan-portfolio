import Henry, { ExperienceBadge, MarkerHighlight, NoWrap, SoftBreak } from '@/components/ui/henry'
import type { HenryExperience } from '@/components/ui/henry'
import { ResumeDropdown } from './ResumeDropdown'
import { SocialLinks } from './SocialLinks'

const EXPERIENCE_BADGES: Record<'rrase' | 'nxtwave' | 'qspiders' | 'secretary', HenryExperience> = {
  rrase: {
    label: 'RRASE College of Engineering',
    role: 'B.E. Electronics and Communication Engineering · CGPA: 9.13/10',
    period: '2024 – 2028',
    chip: 'bg-nb-tag-freelance',
    dot: 'bg-nb-dot-freelance',
  },
  nxtwave: {
    label: 'NxtWave CCBP 4.0',
    role: 'Full-Stack Development Programme',
    period: 'Currently pursuing',
    chip: 'bg-nb-tag-startup',
    dot: 'bg-nb-dot-startup',
  },
  qspiders: {
    label: 'QSpiders',
    role: 'Selected for Training',
    period: 'Selected Candidate',
    chip: 'bg-nb-tag-studio',
    dot: 'bg-nb-dot-studio',
  },
  secretary: {
    label: 'ECE Department Secretary',
    role: 'Student Leadership · RRASE College of Engineering',
    period: 'Department Leadership',
    chip: 'bg-nb-tag-freelance',
    dot: 'bg-nb-dot-freelance',
  },
}

const STAMP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="300" height="200">
  <defs>
    <filter id="distress" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <g filter="url(#distress)" fill="#b92b1a" stroke="#b92b1a">
    <rect x="10" y="16" width="280" height="168" rx="14" fill="none" stroke-width="5" stroke-opacity="0.88"/>
    <rect x="19" y="25" width="262" height="150" rx="9" fill="none" stroke-width="2" stroke-dasharray="7 4" stroke-opacity="0.72"/>
    <text x="150" y="76" text-anchor="middle" stroke="none" font-family="Courier Prime, Courier New, monospace" font-weight="700" font-size="25" letter-spacing="2.2">MANIKANDAN S</text>
    <text x="150" y="109" text-anchor="middle" stroke="none" font-family="Courier Prime, Courier New, monospace" font-weight="700" font-size="16.5" letter-spacing="1.6">FULL-STACK DEVELOPER</text>
    <line x1="48" y1="126" x2="252" y2="126" stroke-width="1.5" stroke-opacity="0.6"/>
    <text x="150" y="152" text-anchor="middle" stroke="none" font-family="Courier Prime, Courier New, monospace" font-weight="700" font-size="15" letter-spacing="2.2">CHENNAI • INDIA</text>
  </g>
</svg>`

const STAMP_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(STAMP_SVG)}`

export function AboutSection() {
  return (
    <Henry
      id="about"
      hideNav
      triggerOnView
      greeting="Hi, I'm Manikandan S."
      label="WHO AM I?"
      headline={
        <>
          I build software
          <br />
          for{' '}
          <NoWrap>
            <MarkerHighlight>real-world problems</MarkerHighlight>.
          </NoWrap>
        </>
      }
      description={
        <>
          <p>
            I&apos;m Manikandan S, a third-year Electronics and Communication Engineering student at{' '}
            <ExperienceBadge item={EXPERIENCE_BADGES.rrase} /> in Chennai, with a CGPA of{' '}
            <NoWrap>9.13/10.</NoWrap>
          </p>
          <p>
            I enjoy building full-stack web applications through{' '}
            <ExperienceBadge item={EXPERIENCE_BADGES.nxtwave} /> <SoftBreak />
            and exploring how AI can solve everyday problems—from a Tamil farming assistant to intelligent hostel
            management and civic complaint systems, alongside training selection at{' '}
            <NoWrap>
              <ExperienceBadge item={EXPERIENCE_BADGES.qspiders} />.
            </NoWrap>
          </p>
          <p>
            As <ExperienceBadge item={EXPERIENCE_BADGES.secretary} /> and a hackathon team captain, I&apos;ve also
            developed practical experience in leadership, teamwork and project coordination.
          </p>
        </>
      }
      primaryAction={{ label: 'View My Projects', href: '#projects' }}
      secondarySlot={
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ResumeDropdown />
          <SocialLinks variant="about" />
        </div>
      }
      status="Open to Internship Opportunities"
      sketch={{
        poster: '/about-portrait.webp',
        width: 1254,
        height: 1254,
      }}
      stamp={{
        src: STAMP_DATA_URI,
        width: 300,
        height: 200,
        x: 91,
        y: 22,
        size: 18,
        rotate: -8,
      }}
      placement={{ x: 75, y: 35, subjectX: 74 }}
      timing={{
        typeStart: 0.25,
        typeSpeed: 0.045,
        typeJitter: 0.03,
        typePause: 0.12,
        typeHold: 0.35,
        dock: 0.85,
        content: 0.45,
        stagger: 0.12,
        reveal: 0.75,
        marker: 0.15,
        markerDraw: 0.9,
        sketch: 0.2,
        sketchFade: 0.85,
        stamp: 0.05,
      }}
    />
  )
}
