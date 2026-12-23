import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  GraduationCap,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react'
import {
  EDUCATION_MILESTONES,
  type EducationMilestone,
  type TimelineMilestoneItem,
} from '@/data/education'
import { type EducationModalState } from './EducationDocumentModal'

const LazyAscendingJourneyCanvas = lazy(() => import('./AscendingJourneyCanvas'))
const LazyEducationDocumentModal = lazy(() =>
  import('./EducationDocumentModal').then((m) => ({ default: m.EducationDocumentModal }))
)

const EASE = [0.16, 1, 0.3, 1] as const

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function AnimatedNumberCounter({
  value,
  decimals,
  suffix = '',
  reducedMotion,
}: {
  value: number
  decimals: number
  suffix?: string
  reducedMotion: boolean
}) {
  const [display, setDisplay] = useState(reducedMotion ? value : 0)

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(value)
      return
    }
    let raf = 0
    const start = performance.now()
    const duration = 850

    const tick = (now: number) => {
      const t = clamp((now - start) / duration, 0, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(value * eased)
      if (t < 1) raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(raf)
  }, [value, reducedMotion])

  return (
    <span className="tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}

function InstitutionVisual({ milestone, compact = false }: { milestone: EducationMilestone; compact?: boolean }) {
  const isPhoto = milestone.asset.kind === 'framed-photo'
  const isDarkCrest = milestone.id === 'engineering' || milestone.id === 'nxtwave'

  if (isPhoto) {
    return (
      <div
        className={`overflow-hidden rounded-[4px] border-[4px] border-[#0A0A0B] bg-[#F3F3F1] p-1 shadow-md ${
          compact ? 'w-36' : 'w-full max-w-[230px]'
        }`}
      >
        <div className="aspect-[770/516] w-full overflow-hidden bg-[#E9E8E4]">
          <img
            src={milestone.asset.src}
            alt={milestone.asset.alt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`flex items-center justify-center rounded-[5px] border border-[#141416]/16 p-2.5 shadow-xs ${
        isDarkCrest ? 'bg-[#0A0A0B]' : 'bg-white'
      } ${compact ? 'h-16 w-24' : 'h-24 w-36'}`}
    >
      <img
        src={milestone.asset.src}
        alt={milestone.asset.alt}
        loading="lazy"
        className="max-h-full max-w-full object-contain"
      />
    </div>
  )
}

function ProgressTimelineList({
  items,
  reducedMotion,
}: {
  items: TimelineMilestoneItem[]
  reducedMotion: boolean
}) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, idx) => {
        const isCurrent = item.state === 'current' || item.state === 'upcoming'
        const isCompleted = item.state === 'completed'

        return (
          <li
            key={item.label}
            className={`flex items-center justify-between gap-3 rounded-[4px] border px-3.5 py-2.5 ${
              isCurrent
                ? 'border-[#FF4829]/45 bg-[#FF4829]/8'
                : 'border-[#141416]/12 bg-[#E9E8E4]/65'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isCompleted ? (
                <CheckCircle2 className="size-4 shrink-0 text-[#141416]" aria-hidden="true" />
              ) : isCurrent ? (
                <span className="relative flex size-4 shrink-0 items-center justify-center">
                  {!reducedMotion && (
                    <span className="absolute size-3 animate-ping rounded-full bg-[#FF4829]/40" />
                  )}
                  <span className="size-2.5 rounded-full bg-[#FF4829]" />
                </span>
              ) : (
                <Clock className="size-4 shrink-0 text-[#55565B]" aria-hidden="true" />
              )}
              <span className="text-xs font-semibold text-[#141416] sm:text-sm">
                0{idx + 1}. {item.label}
              </span>
            </div>

            <span
              className={`rounded-[2px] px-2 py-0.5 font-ea-mono text-[10px] font-medium tracking-[0.08em] uppercase ${
                isCompleted
                  ? 'bg-[#0A0A0B] text-[#F3F3F1]'
                  : isCurrent
                    ? 'bg-[#FF4829] text-white'
                    : 'border border-[#141416]/20 bg-white text-[#55565B]'
              }`}
            >
              {item.statusLabel}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function StaticAscendingExhibition({
  milestones,
  selectedId,
  onSelect,
}: {
  milestones: EducationMilestone[]
  selectedId: EducationMilestone['id'] | null
  onSelect: (id: EducationMilestone['id']) => void
}) {
  return (
    <div className="relative rounded-[6px] border border-[#141416]/14 bg-[#E9E8E4] p-5 sm:p-8">
      <div className="mb-5 flex items-center justify-between gap-2 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
        <span>Ascending Architectural Exhibition</span>
        <span>Sequential Steps 01 → 04</span>
      </div>

      <div className="grid gap-4 md:grid-cols-4 md:items-end">
        {milestones.map((item, idx) => {
          const isSelected = selectedId === item.id
          const elevationClass =
            idx === 0 ? 'md:mb-0' : idx === 1 ? 'md:mb-6' : idx === 2 ? 'md:mb-12' : 'md:mb-18'

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={isSelected}
              className={`group flex flex-col items-start rounded-[5px] border bg-[#F3F3F1] p-4 text-left transition-all ${elevationClass} ${
                isSelected
                  ? 'border-[#FF4829] ring-2 ring-[#FF4829]/25 shadow-lg'
                  : 'border-[#141416]/16 shadow-sm hover:-translate-y-1 hover:border-[#141416]/55'
              }`}
            >
              <span className="font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#55565B] uppercase">
                Step {item.step} · {item.category}
              </span>
              <div className="mt-3">
                <InstitutionVisual milestone={item} compact />
              </div>
              <h3 className="mt-3 font-ea-display text-base font-bold text-[#141416]">{item.institution}</h3>
              <p className="mt-0.5 font-ea-mono text-[11px] text-[#55565B]">{item.platformSubtitle}</p>
              <div className={`mt-3 h-1.5 w-full rounded-xs ${isSelected ? 'bg-[#FF4829]' : 'bg-[#0A0A0B]'}`} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

function MilestoneDetailsBody({
  milestone,
  reducedMotion,
  onOpenCertificates,
  onOpenOffer,
}: {
  milestone: EducationMilestone
  reducedMotion: boolean
  onOpenCertificates: () => void
  onOpenOffer: () => void
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left column: Institution Image + Core Academic / Status Metrics */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        <InstitutionVisual milestone={milestone} />

        {/* Step 01: Two separate animated academic result cards */}
        {milestone.schoolResults && (
          <div className="grid gap-3">
            {milestone.schoolResults.map((res) => (
              <div
                key={res.id}
                className="rounded-[4px] border border-[#141416]/14 bg-[#E9E8E4]/85 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ea-mono text-[10px] font-medium tracking-[0.12em] text-[#55565B] uppercase">
                    {res.standard} — {res.boardTag}
                  </span>
                  <span className="rounded-[2px] bg-[#0A0A0B] px-2 py-0.5 font-ea-mono text-[10px] font-medium text-[#F3F3F1]">
                    Year: {res.year}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="font-ea-display text-2xl font-black text-[#141416]">
                    <AnimatedNumberCounter
                      value={res.percentage}
                      decimals={res.decimals}
                      suffix="%"
                      reducedMotion={reducedMotion}
                    />
                  </p>
                  <span className="font-ea-mono text-[10px] text-[#55565B]">100% Scale</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#141416]/12">
                  <m.div
                    initial={reducedMotion ? false : { width: 0 }}
                    animate={{ width: `${res.percentage}%` }}
                    transition={{ duration: 0.85, ease: EASE }}
                    className="h-full rounded-full bg-[#FF4829]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 02: Verified CGPA Metric Card */}
        {milestone.cgpaMetric && (
          <div className="rounded-[4px] border border-[#141416]/14 bg-[#E9E8E4]/85 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-ea-mono text-[10px] font-medium tracking-[0.12em] text-[#55565B] uppercase">
                {milestone.cgpaMetric.label}
              </span>
              <GraduationCap className="size-4 text-[#FF4829]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <p className="font-ea-display text-3xl font-black text-[#141416]">
                <AnimatedNumberCounter
                  value={milestone.cgpaMetric.value}
                  decimals={2}
                  reducedMotion={reducedMotion}
                />
              </p>
              <span className="font-ea-mono text-xs text-[#55565B]">/ {milestone.cgpaMetric.scale}.0</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#141416]/12">
              <m.div
                initial={reducedMotion ? false : { width: 0 }}
                animate={{ width: `${(milestone.cgpaMetric.value / milestone.cgpaMetric.scale) * 100}%` }}
                transition={{ duration: 0.9, ease: EASE }}
                className="h-full rounded-full bg-[#FF4829]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Right column: Narrative, Metadata, Progress Timelines, Tech Icons & Document CTA */}
      <div className="space-y-4 lg:col-span-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4829] px-3 py-0.5 font-ea-mono text-[10px] font-medium tracking-[0.1em] text-white uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            <span>{milestone.statusBadge}</span>
          </span>
          <h3 className="mt-2.5 font-ea-display text-2xl font-black tracking-[-0.03em] text-[#141416] sm:text-3xl">
            {milestone.institution}
          </h3>
          <p className="mt-1 text-base font-semibold text-[#141416]/90">
            {milestone.qualification}
            {milestone.department ? ` · ${milestone.department}` : ''}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-ea-mono text-xs text-[#55565B]">
            <span>{milestone.period}</span>
            {milestone.university && (
              <span className="inline-flex items-center gap-1">
                <Building2 className="size-3.5" aria-hidden="true" />
                <span>{milestone.university}</span>
              </span>
            )}
            {milestone.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                <span>{milestone.location}</span>
              </span>
            )}
            {milestone.role && (
              <span className="font-semibold text-[#141416]">Leadership: {milestone.role}</span>
            )}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#141416] sm:text-base">{milestone.description}</p>

        {/* Step 03 / Step 04 Progress Timeline */}
        {milestone.progressTimeline && (
          <div>
            <h4 className="mb-2 font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
              Progress Milestones
            </h4>
            <ProgressTimelineList items={milestone.progressTimeline} reducedMotion={reducedMotion} />
          </div>
        )}

        {/* Step 03 Personally Learned Technology Icons */}
        {milestone.techSkills && (
          <div>
            <h4 className="mb-2 font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
              Personally Learned Technologies
            </h4>
            <div className="flex flex-wrap gap-2">
              {milestone.techSkills.map((tech) => (
                <span
                  key={tech.name}
                  className="inline-flex items-center gap-2 rounded-[4px] border border-[#141416]/16 bg-white px-3 py-1.5 text-xs font-semibold text-[#141416] shadow-xs"
                >
                  <img src={tech.icon} alt="" width={16} height={16} className="size-4 object-contain" />
                  <span>{tech.name}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* General focus tags */}
        {!milestone.techSkills && (
          <div>
            <h4 className="mb-2 font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
              Key Focus Areas
            </h4>
            <div className="flex flex-wrap gap-2">
              {milestone.focusTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[3px] border border-[#141416]/14 bg-white px-2.5 py-1 font-ea-mono text-[11px] font-medium text-[#141416]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {milestone.honestyNote && (
          <p className="rounded-[4px] border border-dashed border-[#141416]/22 bg-[#E9E8E4]/70 px-3.5 py-2 font-ea-mono text-[11px] leading-relaxed text-[#55565B]">
            {milestone.honestyNote}
          </p>
        )}

        {/* Verified Certificates or Public-Safe Offer Letter Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {milestone.certificates && milestone.certificates.length > 0 && (
            <button
              type="button"
              onClick={onOpenCertificates}
              className="inline-flex min-h-10 items-center gap-2 rounded-[4px] bg-[#0A0A0B] px-4 py-2 font-ea-mono text-xs font-medium text-[#F3F3F1] transition-colors hover:bg-[#FF4829]"
            >
              <Award className="size-4" aria-hidden="true" />
              <span>View Certificates ({milestone.certificates.length})</span>
            </button>
          )}

          {milestone.offerLetter && (
            <button
              type="button"
              onClick={onOpenOffer}
              className="inline-flex min-h-10 items-center gap-2 rounded-[4px] bg-[#0A0A0B] px-4 py-2 font-ea-mono text-xs font-medium text-[#F3F3F1] transition-colors hover:bg-[#FF4829]"
            >
              <FileCheck2 className="size-4" aria-hidden="true" />
              <span>View Training Offer Letter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function EducationSection() {
  const systemReducedMotion = Boolean(useReducedMotion())
  const sectionRef = useRef<HTMLElement>(null)
  const stageBoxRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0.35)

  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [inView, setInView] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)
  const [selectedId, setSelectedId] = useState<EducationMilestone['id'] | null>(null)
  const [hoveredId, setHoveredId] = useState<EducationMilestone['id'] | null>(null)
  const [mobileStep, setMobileStep] = useState(0)
  const [docModal, setDocModal] = useState<EducationModalState>(null)

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      if (w < 768) setViewportMode('mobile')
      else if (w < 1100) setViewportMode('tablet')
      else setViewportMode('desktop')
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting)
      },
      { threshold: 0.05, rootMargin: '120px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const box = stageBoxRef.current ?? sectionRef.current
      if (!box) return
      const rect = box.getBoundingClientRect()
      const vh = window.innerHeight
      const raw = (vh - rect.top) / (rect.height + vh * 0.55)
      scrollProgressRef.current = clamp(raw, 0, 1)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!selectedId || docModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, docModal])

  useEffect(() => {
    const onExternalSelect = (event: Event) => {
      const custom = event as CustomEvent<string>
      const targetId = custom.detail
      const matchIndex = EDUCATION_MILESTONES.findIndex((m) => m.id === targetId)
      if (matchIndex >= 0) {
        setSelectedId(EDUCATION_MILESTONES[matchIndex].id)
        setMobileStep(matchIndex)
      }
    }
    window.addEventListener('portfolio:select-education-milestone', onExternalSelect)
    return () =>
      window.removeEventListener('portfolio:select-education-milestone', onExternalSelect)
  }, [])

  const selectedMilestone = selectedId
    ? EDUCATION_MILESTONES.find((m) => m.id === selectedId) ?? null
    : null

  const mobileMilestone = EDUCATION_MILESTONES[mobileStep] ?? EDUCATION_MILESTONES[0]

  const stepMilestone = (delta: -1 | 1) => {
    const curIdx = selectedId ? EDUCATION_MILESTONES.findIndex((m) => m.id === selectedId) : 0
    const nextIdx = (curIdx + delta + EDUCATION_MILESTONES.length) % EDUCATION_MILESTONES.length
    setSelectedId(EDUCATION_MILESTONES[nextIdx].id)
  }

  return (
    <section
      id="education"
      ref={sectionRef}
      tabIndex={-1}
      aria-labelledby="education-heading"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[#141416]/12 bg-[#E9E8E4] text-[#141416]"
    >
      {/* Generous top padding ensures heading & step nav never sit under the 64px fixed StickyNav */}
      <div className="portfolio-section-wrap pb-16 pt-24 sm:pb-24 sm:pt-28">
        {/* Architectural Header */}
        <m.div
          initial={systemReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.75, ease: EASE }}
          className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2.5 font-ea-mono text-xs font-medium tracking-[0.2em] text-[#55565B] uppercase">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-[#FF4829]" />
              <span>07 / EDUCATION &amp; PROFESSIONAL TRAINING</span>
            </p>
            <h2
              id="education-heading"
              className="mt-4 font-ea-display text-3xl leading-[0.98] font-black tracking-[-0.04em] text-[#141416] uppercase sm:text-5xl"
            >
              The Journey of <span className="font-light text-[#55565B]">Growth</span>
            </h2>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#55565B] sm:text-base">
              From academic foundations to professional development, every milestone shapes my journey as a technology
              enthusiast and developer.
            </p>
          </div>

          {/* Sequential Milestone Selector Bar */}
          <nav aria-label="Learning journey milestones" className="flex flex-wrap items-center gap-2">
            {EDUCATION_MILESTONES.map((milestone) => {
              const active = selectedId === milestone.id
              return (
                <button
                  key={milestone.id}
                  type="button"
                  onClick={() => {
                    setSelectedId((prev) => (prev === milestone.id ? null : milestone.id))
                    const idx = EDUCATION_MILESTONES.findIndex((m) => m.id === milestone.id)
                    if (idx >= 0) setMobileStep(idx)
                  }}
                  onMouseEnter={() => setHoveredId(milestone.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  aria-pressed={active}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.08em] uppercase transition-all ${
                    active
                      ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1] ring-2 ring-[#FF4829]/35 shadow-sm'
                      : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416] hover:bg-white'
                  }`}
                >
                  <span className={active ? 'text-[#FF4829]' : 'text-[#55565B]'}>{milestone.step}</span>
                  <span>{milestone.shortTitle}</span>
                </button>
              )
            })}
          </nav>
        </m.div>

        {/* Desktop & Tablet Interactive 3D Ascending Exhibition */}
        <div ref={stageBoxRef} className="mt-8 hidden md:block">
          {systemReducedMotion || webglFailed ? (
            <StaticAscendingExhibition
              milestones={EDUCATION_MILESTONES}
              selectedId={selectedId}
              onSelect={(id) => setSelectedId((prev) => (prev === id ? null : id))}
            />
          ) : (
            <div className="relative h-[560px] w-full overflow-hidden rounded-[6px] border border-[#141416]/14 bg-[#E9E8E4] lg:h-[620px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 52% 45%, rgba(243,243,241,0.88) 0%, rgba(233,232,228,0.45) 56%, rgba(214,212,205,0.58) 100%)',
                }}
              />

              {/* Top Exhibition HUD */}
              <div className="pointer-events-none absolute inset-x-5 top-4 z-20 flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase sm:text-[11px]">
                  <Compass className="size-3.5 text-[#FF4829]" aria-hidden="true" />
                  <span>
                    {selectedId
                      ? 'Camera Focused · Click outside or press Esc to restore overview'
                      : 'Scroll gently guides camera · Click any platform card to inspect'}
                  </span>
                </div>

                {selectedId && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="pointer-events-auto inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#141416]/20 bg-[#0A0A0B] px-3 py-1 font-ea-mono text-[10px] font-medium tracking-[0.1em] text-[#F3F3F1] uppercase hover:bg-[#FF4829]"
                  >
                    <span>Restore Overview</span>
                  </button>
                )}
              </div>

              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-ea-mono text-xs tracking-[0.14em] text-[#55565B] uppercase">
                    Assembling 3D Architectural Exhibition…
                  </div>
                }
              >
                <LazyAscendingJourneyCanvas
                  milestones={EDUCATION_MILESTONES}
                  selectedId={selectedId}
                  hoveredId={hoveredId}
                  onSelect={(id) => setSelectedId(id)}
                  onHover={setHoveredId}
                  scrollProgressRef={scrollProgressRef}
                  inView={inView}
                  isTablet={viewportMode === 'tablet'}
                  onWebglError={() => setWebglFailed(true)}
                />
              </Suspense>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3.5 left-5 right-5 flex items-center justify-between font-ea-mono text-[10px] tracking-[0.16em] text-[#55565B]/80 uppercase"
              >
                <span>Step 01 · School Foundation</span>
                <span>Step 04 · Industry Training Selection</span>
              </div>
            </div>
          )}
        </div>

        {/* Lightweight Touch-Friendly Sequential Mobile Staircase (< 768px) */}
        <div className="mt-8 md:hidden">
          <div className="rounded-[6px] border border-[#141416]/16 bg-[#F3F3F1] p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-[#141416]/12 pb-3">
              <div className="flex items-center gap-2 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#55565B] uppercase">
                <BookOpen className="size-3.5 text-[#FF4829]" aria-hidden="true" />
                <span>
                  Step {mobileMilestone.step} / 0{EDUCATION_MILESTONES.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {EDUCATION_MILESTONES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Go to ${item.institution}`}
                    onClick={() => setMobileStep(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      mobileStep === idx ? 'w-6 bg-[#FF4829]' : 'w-2 bg-[#141416]/25'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5">
              <MilestoneDetailsBody
                milestone={mobileMilestone}
                reducedMotion={systemReducedMotion}
                onOpenCertificates={() =>
                  setDocModal({
                    kind: 'certificates',
                    title: `${mobileMilestone.institution} Certificates`,
                    items: mobileMilestone.certificates!,
                  })
                }
                onOpenOffer={() =>
                  setDocModal({
                    kind: 'offer',
                    offer: mobileMilestone.offerLetter!,
                  })
                }
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#141416]/12 pt-3">
              <button
                type="button"
                onClick={() =>
                  setMobileStep((prev) => (prev - 1 + EDUCATION_MILESTONES.length) % EDUCATION_MILESTONES.length)
                }
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[#141416]/18 bg-white px-3 font-ea-mono text-xs font-medium text-[#141416]"
              >
                <ArrowLeft className="size-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileStep((prev) => (prev + 1) % EDUCATION_MILESTONES.length)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[4px] border border-[#141416]/18 bg-white px-3 font-ea-mono text-xs font-medium text-[#141416]"
              >
                <span>Next</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Blurred & Dimmed Interactive Detail Panel Overlay (Desktop & Tablet) with Outside-Click Close */}
      <AnimatePresence>
        {selectedMilestone && viewportMode !== 'mobile' && (
          <m.div
            key="edu-detail-backdrop"
            data-edu-backdrop="true"
            initial={systemReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={systemReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedId(null)
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#141416]/36 p-4 backdrop-blur-[5px] sm:p-8"
          >
            <m.article
              key={selectedMilestone.id}
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedMilestone.institution} details`}
              initial={systemReducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={systemReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.985 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="max-h-[82dvh] w-full max-w-4xl overflow-y-auto rounded-[6px] border border-[#141416]/20 bg-[#F3F3F1] p-6 shadow-[0_32px_72px_-20px_rgba(10,10,11,0.5)] sm:p-8"
              style={{ overscrollBehavior: 'contain' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141416]/12 pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-[2px] bg-[#0A0A0B] px-2.5 py-1 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#F3F3F1] uppercase">
                    Step {selectedMilestone.step}
                  </span>
                  <span className="font-ea-mono text-xs tracking-[0.12em] text-[#55565B] uppercase">
                    {selectedMilestone.category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepMilestone(-1)}
                    aria-label="Previous milestone"
                    className="inline-flex size-8 items-center justify-center rounded-[4px] border border-[#141416]/18 bg-white text-[#141416] hover:border-[#141416]"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepMilestone(1)}
                    aria-label="Next milestone"
                    className="inline-flex size-8 items-center justify-center rounded-[4px] border border-[#141416]/18 bg-white text-[#141416] hover:border-[#141416]"
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close milestone detail panel"
                    className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#141416]/20 bg-[#0A0A0B] px-3 font-ea-mono text-[11px] font-medium text-[#F3F3F1] hover:bg-[#FF4829]"
                  >
                    <X className="size-3.5" />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <MilestoneDetailsBody
                  milestone={selectedMilestone}
                  reducedMotion={systemReducedMotion}
                  onOpenCertificates={() =>
                    setDocModal({
                      kind: 'certificates',
                      title: `${selectedMilestone.institution} Certificates`,
                      items: selectedMilestone.certificates!,
                    })
                  }
                  onOpenOffer={() =>
                    setDocModal({
                      kind: 'offer',
                      offer: selectedMilestone.offerLetter!,
                    })
                  }
                />
              </div>
            </m.article>
          </m.div>
        )}
      </AnimatePresence>

      {docModal && (
        <Suspense fallback={null}>
          <LazyEducationDocumentModal state={docModal} onClose={() => setDocModal(null)} />
        </Suspense>
      )}
    </section>
  )
}
