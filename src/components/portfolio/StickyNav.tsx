import { useEffect, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { fullName, PORTFOLIO_SECTIONS } from '@/data/portfolio'
import { cn } from '@/lib/utils'

const DRAWER_EASE = [0.22, 1, 0.36, 1] as const

export function StickyNav() {
  const [visible, setVisible] = useState(false)
  const [activeId, setActiveId] = useState<string>('top')
  const [mobileOpen, setMobileOpen] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => {
      // Reveal sticky bar once the user scrolls past the hero's top navbar
      setVisible(window.scrollY > 110)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu automatically when crossing into full desktop navbar
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (mq.matches) setMobileOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Lock background page scroll while mobile hamburger menu is open & restore seamlessly on close
  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  useEffect(() => {
    const sectionIds = PORTFOLIO_SECTIONS.map((s) => s.id)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
    )

    const observed = new Set<Element>()
    const syncTargets = () => {
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && !observed.has(el)) {
          observer.observe(el)
          observed.add(el)
        }
      }
    }

    syncTargets()
    const mutationObserver = new MutationObserver(syncTargets)
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      mutationObserver.disconnect()
      observer.disconnect()
    }
  }, [])

  const handleSelectMobileLink = () => {
    setMobileOpen(false)
  }

  return (
    <div
      className={cn(
        'portfolio-sticky-shell pointer-events-none',
        visible || mobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
      )}
    >
      {/* Dimmed backdrop behind mobile drawer for outside-click closing */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            key="mobile-nav-backdrop"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="pointer-events-auto fixed inset-0 top-16 z-40 bg-[#141416]/35 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <div
        className={cn(
          'pointer-events-auto relative z-50 border-b border-[rgb(23_20_18/0.12)] bg-[#f6f4f0]/95 backdrop-blur-md transition-shadow duration-300',
          (visible || mobileOpen) && 'shadow-[0_10px_30px_-20px_rgb(23_20_18/0.35)]'
        )}
      >
        <nav
          aria-label="Section navigation"
          className="portfolio-section-wrap flex h-16 items-center justify-between gap-3"
        >
          <a
            href="#top"
            onClick={handleSelectMobileLink}
            className="group portfolio-brand-wordmark inline-flex min-h-11 items-center gap-2 font-ea-display font-black tracking-[-0.04em] text-ea-accent uppercase sm:gap-2.5"
          >
            <img
              src="/ms-logo.svg"
              alt="MS logo"
              width={36}
              height={36}
              className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 md:h-9 md:w-9"
            />
            <span className="truncate">{fullName}</span>
          </a>

          <ul className="portfolio-sticky-nav-list hidden items-center gap-3.5 lg:flex xl:gap-5">
            {PORTFOLIO_SECTIONS.map((section) => {
              const isActive = activeId === section.id
              return (
                <li key={section.id}>
                  <a
                    href={section.href}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'portfolio-sticky-link inline-flex min-h-10 items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase transition-colors hover:text-ea-accent',
                      isActive ? 'target-current text-ea-accent' : 'text-ea-ink'
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'portfolio-sticky-dot h-1.5 w-1.5 rounded-full bg-ea-accent transition-transform duration-200',
                        isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                      )}
                    />
                    <span className="font-ea-mono text-[10px] text-ea-muted">{section.index}</span>
                    <span>{section.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-sticky-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgb(23_20_18/0.2)] bg-[#fbf9f5] text-ea-ink transition-colors hover:border-ea-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <m.div
              key="mobile-nav-drawer"
              id="mobile-sticky-drawer"
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: DRAWER_EASE }}
              className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[rgb(23_20_18/0.1)] bg-[#f6f4f0] px-4 py-4 shadow-lg lg:hidden"
            >
              <ul className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                {PORTFOLIO_SECTIONS.map((section) => {
                  const isActive = activeId === section.id
                  return (
                    <li key={section.id}>
                      <a
                        href={section.href}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={handleSelectMobileLink}
                        className={cn(
                          'flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors',
                          isActive
                            ? 'border-[#ff4829]/35 bg-[#efe9df] text-ea-accent'
                            : 'border-[rgb(23_20_18/0.08)] bg-[#fbf9f5]/70 text-ea-ink hover:bg-[#efe9df]/60'
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-ea-mono text-[10px] text-ea-muted">{section.index}</span>
                          <span>{section.label}</span>
                        </span>
                        {isActive && (
                          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ea-accent" />
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
