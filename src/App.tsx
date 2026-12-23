import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { domAnimation, LazyMotion } from 'motion/react'
import Elias from '@/components/ui/elias-author-hero'
import { StickyNav } from '@/components/portfolio/StickyNav'
import { SocialLinks } from '@/components/portfolio/SocialLinks'
import { fullName, HERO_CONFIG } from '@/data/portfolio'

const AboutSection = lazy(() =>
  import('@/components/portfolio/AboutSection').then((m) => ({ default: m.AboutSection }))
)
const ProjectsSection = lazy(() =>
  import('@/components/portfolio/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
)
const AchievementsSection = lazy(() =>
  import('@/components/portfolio/AchievementsSection').then((m) => ({
    default: m.AchievementsSection,
  }))
)
const TechnicalSkillsSection = lazy(() =>
  import('@/components/portfolio/TechnicalSkillsSection').then((m) => ({
    default: m.TechnicalSkillsSection,
  }))
)
const CertificatesSection = lazy(() =>
  import('@/components/portfolio/CertificatesSection').then((m) => ({
    default: m.CertificatesSection,
  }))
)
const EducationSection = lazy(() =>
  import('@/components/portfolio/EducationSection').then((m) => ({ default: m.EducationSection }))
)
const ContactSection = lazy(() =>
  import('@/components/portfolio/ContactSection').then((m) => ({ default: m.ContactSection }))
)

const SECTION_ORDER = [
  'top',
  'about',
  'projects',
  'achievements',
  'skills',
  'certificates',
  'education',
  'contact',
]

function LazySection({
  id,
  minHeight,
  children,
}: {
  id: string
  minHeight: string
  children: ReactNode
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(() => {
    if (typeof window === 'undefined') return false
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash || hash === 'top') return false
    const targetIdx = SECTION_ORDER.indexOf(hash)
    const selfIdx = SECTION_ORDER.indexOf(id)
    return targetIdx >= selfIdx && selfIdx !== -1
  })

  // Load cleanly when approaching viewport (rootMargin: 550px) OR when any anchor jumps downward
  useEffect(() => {
    if (mounted) return
    const el = hostRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMounted(true)
          observer.disconnect()
        }
      },
      { rootMargin: '550px 0px', threshold: 0 }
    )
    observer.observe(el)

    const handleHashOrJump = (targetHash: string) => {
      const clean = targetHash.replace(/^#/, '')
      const targetIdx = SECTION_ORDER.indexOf(clean)
      const selfIdx = SECTION_ORDER.indexOf(id)
      if (clean === id || (targetIdx >= selfIdx && selfIdx !== -1)) {
        setMounted(true)
      }
    }

    const onHashChange = () => handleHashOrJump(window.location.hash)
    const onDocClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest('a[href^="#"]')
      const href = anchor?.getAttribute('href')
      if (href) handleHashOrJump(href)
    }

    const onOpenCert = () => handleHashOrJump('#certificates')
    const onOpenEdu = () => handleHashOrJump('#education')

    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('portfolio:open-certificate', onOpenCert)
    window.addEventListener('portfolio:select-education-milestone', onOpenEdu)
    document.addEventListener('click', onDocClick)
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('portfolio:open-certificate', onOpenCert)
      window.removeEventListener('portfolio:select-education-milestone', onOpenEdu)
      document.removeEventListener('click', onDocClick)
    }
  }, [id, mounted])

  if (!mounted) {
    return (
      <div
        id={id}
        ref={hostRef}
        aria-hidden="true"
        className={`w-full scroll-mt-16 bg-[#E9E8E4] ${minHeight}`}
      />
    )
  }

  return (
    <Suspense
      fallback={
        <div
          id={id}
          aria-hidden="true"
          className={`w-full scroll-mt-16 bg-[#E9E8E4] ${minHeight}`}
        />
      }
    >
      {children}
    </Suspense>
  )
}

export function App() {
  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-ea-page text-ea-ink font-ea-sans">
        <StickyNav />

        <main>
          {/* 01. Home — Hero Section */}
          <Elias {...HERO_CONFIG} />

          {/* 02. About Me */}
          <LazySection id="about" minHeight="min-h-[680px]">
            <AboutSection />
          </LazySection>

          {/* 03. Projects */}
          <LazySection id="projects" minHeight="min-h-[640px]">
            <ProjectsSection />
          </LazySection>

          {/* 04. Achievements */}
          <LazySection id="achievements" minHeight="min-h-[720px]">
            <AchievementsSection />
          </LazySection>

          {/* 05. Technical Skills */}
          <LazySection id="skills" minHeight="min-h-[760px]">
            <TechnicalSkillsSection />
          </LazySection>

          {/* 06. Certificates & Achievements */}
          <LazySection id="certificates" minHeight="min-h-[640px]">
            <CertificatesSection />
          </LazySection>

          {/* 07. Education & Professional Training */}
          <LazySection id="education" minHeight="min-h-[640px]">
            <EducationSection />
          </LazySection>

          {/* 08. Contact Me */}
          <LazySection id="contact" minHeight="min-h-[560px]">
            <ContactSection />
          </LazySection>
        </main>

        <footer className="border-t border-[rgb(23_20_18/0.12)] bg-ea-page py-8">
          <div className="portfolio-section-wrap flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <a
                href="#top"
                aria-label={`${fullName} home`}
                className="group shrink-0 transition-transform duration-300 hover:scale-105"
              >
                <img
                  src="/ms-logo.svg"
                  alt="MS logo"
                  width={24}
                  height={24}
                  className="h-6 w-6"
                />
              </a>
              <p className="font-ea-mono text-xs tracking-[0.14em] text-ea-muted uppercase">
                © {new Date().getFullYear()} {fullName} · Built with React, TypeScript &amp; Tailwind CSS v4
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <SocialLinks variant="footer" />
              <a
                href="#top"
                className="font-ea-mono text-xs font-medium tracking-[0.16em] text-ea-ink uppercase transition-colors hover:text-ea-accent"
              >
                Back to top ↑
              </a>
            </div>
          </div>
        </footer>
      </div>
    </LazyMotion>
  )
}

export default App
