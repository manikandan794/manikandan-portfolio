import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { m, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Bot,
  Compass,
  FolderGit2,
  Layers3,
  Pause,
  Play,
  RotateCcw,
  Wrench,
} from 'lucide-react'
const LazyOrbitalSkillsCanvas = lazy(() =>
  import('./OrbitalSkillsCanvas').then((m) => ({ default: m.OrbitalSkillsCanvas }))
)
import {
  ORBITAL_LAYERS,
  TECHNICAL_SKILLS,
  type OrbitalLayerMeta,
  type SkillLayerId,
  type SkillSubcategory,
  type TechnicalSkill,
} from '@/data/technicalSkills'

const EASE = [0.16, 1, 0.3, 1] as const

const LAYER_COUNT: Record<SkillLayerId, number> = {
  learned: TECHNICAL_SKILLS.filter((s) => s.layer === 'learned').length,
  'ai-assisted': TECHNICAL_SKILLS.filter((s) => s.layer === 'ai-assisted').length,
  tools: TECHNICAL_SKILLS.filter((s) => s.layer === 'tools').length,
}

const SUBCATEGORIES_BY_LAYER: Record<SkillLayerId | 'all', SkillSubcategory[]> = {
  all: ['Core Language & Markup', 'Frontend & UI', 'Backend & APIs', 'Databases', 'Realtime & AI'],
  learned: [],
  'ai-assisted': ['Frontend & UI', 'Backend & APIs', 'Databases', 'Realtime & AI'],
  tools: ['AI & IDE Workflow', 'Version Control & Hosting'],
}

const LAYER_META_BY_ID: Record<SkillLayerId, OrbitalLayerMeta> = Object.fromEntries(
  ORBITAL_LAYERS.map((l) => [l.id, l])
) as Record<SkillLayerId, OrbitalLayerMeta>

export function TechnicalSkillsSection() {
  const systemReducedMotion = Boolean(useReducedMotion())

  const [activeLayer, setActiveLayer] = useState<SkillLayerId | 'all'>('all')
  const [activeSubcategory, setActiveSubcategory] = useState<SkillSubcategory | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string>('python')
  const [paused, setPaused] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)

  const filteredSkills = useMemo(() => {
    return TECHNICAL_SKILLS.filter((skill) => {
      if (activeLayer !== 'all' && skill.layer !== activeLayer) return false
      if (activeSubcategory !== 'all' && skill.subcategory !== activeSubcategory) return false
      return true
    })
  }, [activeLayer, activeSubcategory])

  // Keep selected skill valid when filters narrow down the active list
  useEffect(() => {
    if (filteredSkills.length === 0) return
    if (!filteredSkills.some((s) => s.id === selectedId)) {
      setSelectedId(filteredSkills[0].id)
    }
  }, [filteredSkills, selectedId])

  const selectedSkill = useMemo<TechnicalSkill>(() => {
    return (
      filteredSkills.find((s) => s.id === selectedId) ??
      TECHNICAL_SKILLS.find((s) => s.id === selectedId) ??
      TECHNICAL_SKILLS[0]
    )
  }, [filteredSkills, selectedId])

  const selectedIndex = filteredSkills.findIndex((s) => s.id === selectedSkill.id)
  const activeSubcategories = SUBCATEGORIES_BY_LAYER[activeLayer]

  const handleSelectLayer = (layer: SkillLayerId | 'all') => {
    setActiveLayer(layer)
    setActiveSubcategory('all')
  }

  const handleStep = (delta: -1 | 1) => {
    if (filteredSkills.length === 0) return
    const current = selectedIndex === -1 ? 0 : selectedIndex
    const next = (current + delta + filteredSkills.length) % filteredSkills.length
    setSelectedId(filteredSkills[next].id)
  }

  const activeLayerMeta = LAYER_META_BY_ID[selectedSkill.layer]

  return (
    <section
      id="skills"
      tabIndex={-1}
      aria-labelledby="skills-heading"
      className="relative scroll-mt-16 overflow-x-clip bg-[#E9E8E4] text-[#141416]"
    >
      {/* Seamless architectural transition from Projects desk (#E9E8E4) */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#141416]/16 to-transparent"
      />

      <div className="portfolio-section-wrap py-16 sm:py-24">
        {/* Editorial Section Header */}
        <m.div
          initial={systemReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.75, ease: EASE }}
          className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2.5 font-ea-mono text-xs font-medium tracking-[0.18em] text-[#55565B] uppercase">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-[#141416]" />
              <span>05 — Technical Skills</span>
            </p>
            <h2
              id="skills-heading"
              className="mt-4 font-ea-display text-3xl leading-[0.98] font-black tracking-[-0.04em] text-[#141416] uppercase sm:text-5xl"
            >
              Core craft &amp; <span className="font-light text-[#55565B]">AI-assisted stack.</span>
            </h2>
            <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#55565B] sm:text-base">
              Three concentric 3D orbits around my developer profile—openly separating personally learned
              fundamentals from AI-assisted project technologies and daily workflow tools, without inflated scores or
              percentages.
            </p>
          </div>

          {/* Honest 3-Layer Legend */}
          <div className="grid gap-2.5 sm:grid-cols-3 lg:max-w-xl">
            {ORBITAL_LAYERS.map((layer) => {
              const isCurrent = activeLayer === layer.id
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => handleSelectLayer(activeLayer === layer.id ? 'all' : layer.id)}
                  className={`flex flex-col items-start rounded-[4px] border p-3 text-left transition-all ${
                    isCurrent
                      ? 'border-[#141416] bg-[#F3F3F1] shadow-sm'
                      : 'border-[#141416]/12 bg-[#F3F3F1]/75 hover:border-[#141416]/40 hover:bg-[#F3F3F1]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#55565B] uppercase">
                    <span
                      aria-hidden="true"
                      className={`size-2 rounded-full ${
                        layer.id === 'learned'
                          ? 'bg-[#141416]'
                          : layer.id === 'ai-assisted'
                            ? 'bg-[#FF4829]'
                            : 'bg-[#55565B]'
                      }`}
                    />
                    Orbit {layer.ringNumber} · {LAYER_COUNT[layer.id]}
                  </span>
                  <span className="mt-1 font-ea-sans text-xs font-semibold text-[#141416]">
                    {layer.title}
                  </span>
                </button>
              )
            })}
          </div>
        </m.div>

        {/* Orbital Filter Bar */}
        <div className="mt-8 flex flex-col gap-3 border-y border-[#141416]/12 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter orbital layers">
            <button
              type="button"
              role="tab"
              aria-selected={activeLayer === 'all'}
              onClick={() => handleSelectLayer('all')}
              className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.1em] uppercase transition-colors ${
                activeLayer === 'all'
                  ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1]'
                  : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416]'
              }`}
            >
              <Layers3 className="size-3.5" aria-hidden="true" />
              <span>All Orbits ({TECHNICAL_SKILLS.length})</span>
            </button>

            {ORBITAL_LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={activeLayer === layer.id}
                onClick={() => handleSelectLayer(layer.id)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.08em] uppercase transition-colors ${
                  activeLayer === layer.id
                    ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1]'
                    : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416]'
                }`}
              >
                <span>{layer.shortLabel}</span>
                <span className="opacity-65">({LAYER_COUNT[layer.id]})</span>
              </button>
            ))}
          </div>

          {/* Orbit Motion Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#141416]/18 bg-[#F3F3F1] px-3 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.1em] text-[#141416] uppercase transition-colors hover:border-[#141416]"
            >
              {paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setResetSignal((n) => n + 1)
                setPaused(false)
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#141416]/18 bg-[#F3F3F1] px-3 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.1em] text-[#141416] uppercase transition-colors hover:border-[#141416]"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Reset View</span>
            </button>
          </div>
        </div>

        {/* Sub-domain filter pills to avoid overcrowding on Layer 2 */}
        {activeSubcategories.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
              Focus Domain:
            </span>
            <button
              type="button"
              onClick={() => setActiveSubcategory('all')}
              className={`rounded-[3px] border px-2.5 py-1 font-ea-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                activeSubcategory === 'all'
                  ? 'border-[#141416] bg-[#141416] text-[#F3F3F1]'
                  : 'border-[#141416]/15 bg-[#F3F3F1]/80 text-[#55565B] hover:border-[#141416]/50 hover:text-[#141416]'
              }`}
            >
              All Visible
            </button>
            {activeSubcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubcategory((prev) => (prev === sub ? 'all' : sub))}
                className={`rounded-[3px] border px-2.5 py-1 font-ea-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                  activeSubcategory === sub
                    ? 'border-[#141416] bg-[#141416] text-[#F3F3F1]'
                    : 'border-[#141416]/15 bg-[#F3F3F1]/80 text-[#55565B] hover:border-[#141416]/50 hover:text-[#141416]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Main 3D Orbital Stage + Selected Technology Inspector */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* 3D Orbital Canvas */}
          <div className="lg:col-span-7 xl:col-span-8">
            <Suspense
              fallback={
                <div className="flex h-[430px] w-full items-center justify-center rounded-[6px] border border-[#141416]/14 bg-[#E9E8E4] font-ea-mono text-xs tracking-[0.14em] text-[#55565B] uppercase sm:h-[540px] lg:h-[620px]">
                  Initializing 3D Technical Orbit…
                </div>
              }
            >
              <LazyOrbitalSkillsCanvas
                skills={filteredSkills}
                activeLayer={activeLayer}
                selectedId={selectedSkill.id}
                onSelectSkill={(skill) => setSelectedId(skill.id)}
                paused={paused}
                onTogglePause={() => setPaused((p) => !p)}
                reducedMotion={systemReducedMotion}
                resetSignal={resetSignal}
              />
            </Suspense>
          </div>

          {/* Detail Inspector Card (#F3F3F1 editorial surface) */}
          <aside
            aria-label="Selected technology details"
            className="flex flex-col justify-between rounded-[6px] border border-[#141416]/16 bg-[#F3F3F1] p-6 shadow-[0_18px_40px_-24px_rgba(10,10,11,0.28)] sm:p-7 lg:col-span-5 xl:col-span-4"
          >
            <div>
              {/* Top Meta & Prev/Next controls */}
              <div className="flex items-center justify-between gap-3 border-b border-[#141416]/12 pb-4">
                <span className="font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
                  Orbit {activeLayerMeta.ringNumber} · {selectedSkill.subcategory}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous technology"
                    onClick={() => handleStep(-1)}
                    className="inline-flex size-8 items-center justify-center rounded-[3px] border border-[#141416]/16 bg-[#E9E8E4]/60 text-[#141416] transition-colors hover:border-[#141416] hover:bg-white"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next technology"
                    onClick={() => handleStep(1)}
                    className="inline-flex size-8 items-center justify-center rounded-[3px] border border-[#141416]/16 bg-[#E9E8E4]/60 text-[#141416] transition-colors hover:border-[#141416] hover:bg-white"
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* Selected Logo + Title */}
              <div className="mt-5 flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-[6px] border border-[#141416]/14 bg-white p-2.5 shadow-xs">
                  <img
                    src={selectedSkill.icon}
                    alt={`${selectedSkill.name} logo`}
                    width={36}
                    height={36}
                    className="size-9 object-contain"
                  />
                </div>

                <div>
                  <h3 className="font-ea-display text-2xl font-black tracking-[-0.03em] text-[#141416]">
                    {selectedSkill.name}
                  </h3>
                  <p className="mt-0.5 font-ea-mono text-[11px] tracking-[0.1em] text-[#55565B] uppercase">
                    {activeLayerMeta.title}
                  </p>
                </div>
              </div>

              {/* Experience Category Callout (clear separation of learned vs AI-assisted vs tool) */}
              <div className="mt-5 rounded-[4px] border border-[#141416]/12 bg-[#E9E8E4]/70 p-3.5">
                <div className="flex items-center gap-2">
                  {selectedSkill.layer === 'learned' ? (
                    <BookOpenCheck className="size-4 shrink-0 text-[#141416]" aria-hidden="true" />
                  ) : selectedSkill.layer === 'ai-assisted' ? (
                    <Bot className="size-4 shrink-0 text-[#FF4829]" aria-hidden="true" />
                  ) : (
                    <Wrench className="size-4 shrink-0 text-[#55565B]" aria-hidden="true" />
                  )}
                  <span
                    className={`rounded-[2px] px-2 py-0.5 font-ea-mono text-[10px] font-medium tracking-[0.1em] uppercase ${
                      selectedSkill.layer === 'learned'
                        ? 'bg-[#0A0A0B] text-[#F3F3F1]'
                        : selectedSkill.layer === 'ai-assisted'
                          ? 'bg-[#FF4829]/12 text-[#141416] ring-1 ring-[#FF4829]/35'
                          : 'bg-[#141416]/10 text-[#141416]'
                    }`}
                  >
                    {selectedSkill.experienceCategory}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#55565B]">
                  {selectedSkill.experienceDetail}
                </p>
              </div>

              {/* Purpose */}
              <div className="mt-5">
                <h4 className="font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
                  Purpose
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#141416]">
                  {selectedSkill.purpose}
                </p>
              </div>

              {/* Verified Related Projects */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="inline-flex items-center gap-1.5 font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
                    <FolderGit2 className="size-3.5" aria-hidden="true" />
                    <span>Verified Related Projects</span>
                  </h4>
                  <span className="font-ea-mono text-[10px] text-[#55565B]">
                    {selectedSkill.verifiedProjects.length}
                  </span>
                </div>

                {selectedSkill.verifiedProjects.length > 0 ? (
                  <ul className="mt-2.5 space-y-2">
                    {selectedSkill.verifiedProjects.map((proj) => (
                      <li key={proj.title}>
                        <a
                          href={proj.href}
                          className="group flex items-start justify-between gap-3 rounded-[4px] border border-[#141416]/12 bg-white/80 px-3 py-2 transition-colors hover:border-[#141416] hover:bg-white"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#141416] group-hover:underline">
                              {proj.title}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#55565B]">
                              {proj.role}
                            </p>
                          </div>
                          <ArrowUpRight
                            className="mt-0.5 size-3.5 shrink-0 text-[#55565B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#141416]"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-2.5 rounded-[4px] border border-dashed border-[#141416]/20 bg-[#E9E8E4]/50 px-3 py-2.5 text-xs leading-relaxed text-[#55565B]">
                    {selectedSkill.verificationNote ??
                      'Practiced in coursework & standalone exercises rather than the five showcase repositories.'}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Transparency Note */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#141416]/12 pt-4 font-ea-mono text-[10px] tracking-[0.1em] text-[#55565B] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="size-3.5" aria-hidden="true" />
                <span>Click any orbiting icon</span>
              </span>
              <span>
                {selectedIndex + 1} / {filteredSkills.length}
              </span>
            </div>
          </aside>
        </div>

        {/* Tactile Quick-Select Strip + Legend for Effortless Touch & Keyboard Accessibility */}
        <div className="mt-6 rounded-[6px] border border-[#141416]/12 bg-[#F3F3F1]/80 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <span className="font-ea-mono text-[10px] font-medium tracking-[0.16em] text-[#55565B] uppercase">
              Quick Index — {filteredSkills.length} Technologies Shown
            </span>
            <div className="flex flex-wrap items-center gap-3 font-ea-mono text-[10px] tracking-[0.08em] text-[#55565B] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#141416]" />
                <span>Core Learned</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#FF4829]" />
                <span>AI-Assisted</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#55565B]" />
                <span>Tooling</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {filteredSkills.map((skill) => {
              const active = skill.id === selectedSkill.id
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedId(skill.id)}
                  className={`inline-flex min-h-9 items-center gap-2 rounded-[4px] border px-2.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1] shadow-xs'
                      : 'border-[#141416]/14 bg-white text-[#141416] hover:border-[#141416]/50'
                  }`}
                >
                  <img
                    src={skill.icon}
                    alt=""
                    width={15}
                    height={15}
                    loading="lazy"
                    className={`size-3.5 object-contain ${active ? 'rounded-[2px] bg-[#F3F3F1] p-0.5' : ''}`}
                  />
                  <span>{skill.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Smooth bottom color transition from #E9E8E4 to #EFE9DF / Certificates surface */}
      <div
        aria-hidden="true"
        className="h-6 w-full bg-gradient-to-b from-[#E9E8E4] to-transparent"
      />
    </section>
  )
}
