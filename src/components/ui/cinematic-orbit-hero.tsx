'use client'

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import type { MotionValue } from 'motion/react'
import { ChevronLeft, ChevronRight, Expand, Grid2X2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { AchievementManifestItem } from '@/data/achievementsMetadata'
import {
  generateOrbitCollectionGeometry,
  splitBalancedCollections,
} from '@/lib/achievementsOrbit'
import type { OrbitCardGeometry } from '@/lib/achievementsOrbit'
import { cn } from '@/lib/utils'

export interface OrbitOriginRect {
  left: number
  top: number
  width: number
  height: number
}

export interface CinematicOrbitHeroProps {
  /** Dynamically discovered achievement items */
  items: AchievementManifestItem[]
  /** Section eyebrow above the title */
  eyebrow?: string
  /** Main display headline */
  heading?: string
  /** Short editorial subtitle */
  subtitle?: string
  /** Optional HTML section id */
  id?: string
  /** Max cards rendered simultaneously on desktop */
  maxDesktopCards?: number
  /** Max cards rendered simultaneously on mobile */
  maxMobileCards?: number
  /** Currently inspected item index so source frame smoothly yields to lightbox */
  activeItemIndex?: number | null
  /** Called when visitor clicks/taps an orbiting photograph */
  onSelectItem?: (
    item: AchievementManifestItem,
    globalIndex: number,
    originRect?: OrbitOriginRect
  ) => void
  /** Called when visitor triggers View All Moments */
  onOpenAll?: () => void
  /** Extra classes for the section root */
  className?: string
}

// Preserved signature spring configs from the original 21st.dev component
const SPRING_CONFIG = { stiffness: 40, damping: 25, mass: 1 } as const
const PROGRESS_SPRING = { stiffness: 60, damping: 30, restDelta: 0.001 } as const

function usePointerParallax(active: boolean, enabled: boolean) {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, SPRING_CONFIG)
  const y = useSpring(rawY, SPRING_CONFIG)

  useEffect(() => {
    if (!enabled || !active) {
      rawX.set(0)
      rawY.set(0)
      return
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2)
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    const onLeave = () => {
      rawX.set(0)
      rawY.set(0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [active, enabled, rawX, rawY])

  return { x, y }
}

interface OrbitCardProps {
  card: OrbitCardGeometry
  progress: MotionValue<number>
  pointer: { x: MotionValue<number>; y: MotionValue<number> }
  isSpreadActive: boolean
  isMobile: boolean
  isLifted: boolean
  onSelect?: (
    item: AchievementManifestItem,
    globalIndex: number,
    originRect?: OrbitOriginRect
  ) => void
}

function OrbitCard({
  card,
  progress,
  pointer,
  isSpreadActive,
  isMobile,
  isLifted,
  onSelect,
}: OrbitCardProps) {
  const { item, globalIndex, linearOffset, linearRotate, z } = card
  const activeTarget = isMobile ? card.mobile : card.desktop
  const depthFactor = 0.2 + z / 200
  const [hovered, setHovered] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const translate = useTransform(
    [progress, pointer.x, pointer.y],
    (latest: number[]) => {
      const p = latest[0] ?? 0
      const px = latest[1] ?? 0
      const py = latest[2] ?? 0
      const easeP = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const tx = linearOffset.x + (activeTarget.xVw - linearOffset.x) * easeP
      const ty = linearOffset.y + (activeTarget.yVh - linearOffset.y) * easeP

      const dx = tx - px * (isMobile ? 2 : 4.2) * depthFactor * p
      const dy = ty - py * (isMobile ? 1.5 : 3.4) * depthFactor * p
      return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`
    }
  )

  const rotate = useTransform(progress, [0, 1], [linearRotate, activeTarget.rotate])
  const scale = useTransform(progress, [0, 1], [0.64, activeTarget.scale])
  const label = item.title || 'Captured recognition moment'

  const handleCardClick = () => {
    const rect = buttonRef.current?.getBoundingClientRect()
    onSelect?.(
      item,
      globalIndex,
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : undefined
    )
  }

  return (
    <motion.div
      className="absolute top-1/2 left-1/2 cursor-pointer will-change-transform focus-visible:outline-none"
      style={{
        width: `${activeTarget.widthPx}px`,
        height: `${activeTarget.heightPx}px`,
        zIndex: hovered ? 999 : z,
        translate,
        rotate,
        scale,
      }}
      animate={{ opacity: isLifted ? 0.12 : 1 }}
      whileHover={
        isSpreadActive
          ? {
              scale: activeTarget.scale * 1.13,
              transition: SPRING_CONFIG,
            }
          : undefined
      }
      whileTap={{ scale: activeTarget.scale * 0.97 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleCardClick}
        aria-label={`Open ${label}`}
        className={cn(
          'group relative block h-full w-full overflow-hidden rounded-xl border-[3px] border-[#F3F3F1] bg-[#F3F3F1] text-left',
          'shadow-[0_18px_36px_-14px_rgba(10,10,11,0.28)] ring-1 ring-black/10 transition-shadow duration-300',
          'hover:shadow-[0_26px_48px_-12px_rgba(10,10,11,0.42)] hover:ring-[#FF5035]/60',
          'focus-visible:ring-2 focus-visible:ring-[#FF5035] focus-visible:outline-none'
        )}
      >
        <img
          src={item.previewSrc}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className="h-full w-full rounded-[8px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
        />

        {/* Subtle editorial caption overlay on hover/focus */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[#0A0A0B]/88 via-[#0A0A0B]/40 to-transparent px-2.5 pt-6 pb-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="line-clamp-2 font-ea-sans text-[11px] leading-tight font-medium text-[#F3F3F1]">
            {label}
          </span>
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF5035] text-white">
            <Expand className="h-2.5 w-2.5" />
          </span>
        </div>
      </button>
    </motion.div>
  )
}

export default function CinematicOrbitHero({
  items,
  eyebrow = '04 / ACHIEVEMENTS',
  heading = 'Moments of Recognition.',
  subtitle = 'Every achievement reflects a journey of learning, teamwork, innovation and determination.',
  id = 'achievements',
  maxDesktopCards = 10,
  maxMobileCards = 6,
  activeItemIndex = null,
  onSelectItem,
  onOpenAll,
  className,
}: CinematicOrbitHeroProps) {
  const wrapRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const [viewportWidth, setViewportWidth] = useState<number>(1280)
  const [activeCollectionIndex, setActiveCollectionIndex] = useState(0)

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth)
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  const isMobile = viewportWidth < 768
  const maxPerOrbit =
    viewportWidth <= 380
      ? Math.min(4, maxMobileCards)
      : viewportWidth <= 520
        ? Math.min(5, maxMobileCards)
        : isMobile
          ? maxMobileCards
          : maxDesktopCards
  const viewportScale = Math.min(Math.max(viewportWidth / 1280, 0.72), 1.12)

  const collections = useMemo(
    () => splitBalancedCollections(items, maxPerOrbit),
    [items, maxPerOrbit]
  )

  const safeCollectionIndex =
    collections.length === 0 ? 0 : Math.min(activeCollectionIndex, collections.length - 1)
  const activeCollection = collections[safeCollectionIndex] ?? []

  // Compute global offset so each card knows its index across the full manifest
  const globalIndexOffset = useMemo(() => {
    let offset = 0
    for (let i = 0; i < safeCollectionIndex; i += 1) {
      offset += collections[i]?.length ?? 0
    }
    return offset
  }, [collections, safeCollectionIndex])

  const cards = useMemo(
    () =>
      generateOrbitCollectionGeometry(
        activeCollection,
        globalIndexOffset,
        viewportScale
      ),
    [activeCollection, globalIndexOffset, viewportScale]
  )

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start start', 'end end'],
  })
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING)
  const progress = useTransform(smoothProgress, [0.06, 0.86], [0, 1])

  const [spread, setSpread] = useState(false)
  useMotionValueEvent(progress, 'change', (p) => setSpread(p > 0.72))

  const pointer = usePointerParallax(spread, !prefersReducedMotion)
  const glowScale = useTransform(progress, [0, 1], [0.85, 1])
  const headerOpacity = useTransform(progress, [0, 0.25], [0.92, 1])
  const headerScale = useTransform(progress, [0, 0.35], [0.97, 1])

  const handlePrevCollection = () => {
    if (collections.length <= 1) return
    setActiveCollectionIndex((prev) =>
      prev <= 0 ? collections.length - 1 : prev - 1
    )
  }

  const handleNextCollection = () => {
    if (collections.length <= 1) return
    setActiveCollectionIndex((prev) =>
      prev >= collections.length - 1 ? 0 : prev + 1
    )
  }

  // Accessible static archival view for prefers-reduced-motion users
  if (prefersReducedMotion) {
    return (
      <section
        id={id}
        ref={wrapRef}
        className={cn(
          'relative w-full border-t border-[rgb(23_20_18/0.12)] bg-[#E9E8E4] py-20 text-[#141416]',
          className
        )}
      >
        <div className="portfolio-section-wrap">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-ea-mono text-[11px] font-medium tracking-[0.22em] text-[#FF5035] uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-3 font-ea-display text-4xl font-black tracking-[-0.04em] text-[#141416] uppercase sm:text-5xl">
              {heading}
            </h2>
            <p className="mx-auto mt-3 max-w-[54ch] text-sm leading-relaxed text-[#55565B] sm:text-base">
              {subtitle}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center rounded-full border border-[rgb(23_20_18/0.14)] bg-[#F3F3F1] px-3.5 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.12em] text-[#141416] uppercase">
                {items.length} {items.length === 1 ? 'Captured Moment' : 'Captured Moments'}
              </span>
              {items.length > 0 && onOpenAll && (
                <button
                  type="button"
                  onClick={onOpenAll}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#0A0A0B] px-4 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.14em] text-[#F3F3F1] uppercase transition-colors hover:bg-[#FF5035]"
                >
                  <Grid2X2 className="h-3.5 w-3.5" />
                  View All Moments
                </button>
              )}
            </div>
          </div>

          {items.length === 0 ? (
            <div className="mx-auto mt-12 max-w-md rounded-2xl border border-[rgb(23_20_18/0.14)] bg-[#F3F3F1] p-8 text-center text-sm text-[#55565B]">
              No photographs currently available in the gallery manifest.
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem?.(item, idx)}
                  className="group overflow-hidden rounded-2xl border border-[#F3F3F1] bg-[#F3F3F1] p-2.5 text-left shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#FF5035] focus-visible:outline-none"
                >
                  <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#E9E8E4]/65">
                    <img
                      src={item.previewSrc}
                      alt={item.alt}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <p className="mt-2.5 truncate px-1 font-ea-sans text-xs font-semibold text-[#141416]">
                    {item.title || `Moment ${idx + 1}`}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    )
  }

  return (
    <section
      id={id}
      ref={wrapRef}
      aria-label="Achievements 3D Orbital Gallery"
      className={cn(
        'relative w-full border-t border-[rgb(23_20_18/0.12)] bg-[#E9E8E4] text-[#141416]',
        items.length > 0 ? 'h-[350vh]' : 'min-h-[70vh] py-24',
        className
      )}
    >
      <div
        className={cn(
          'w-full overflow-x-clip overflow-y-hidden',
          items.length > 0
            ? 'sticky top-0 flex h-[100svh] flex-col items-center justify-between'
            : 'flex flex-col items-center justify-center'
        )}
      >
        {/* Subtle monochrome editorial radial backdrop glow */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center blur-[110px]"
          style={{ scale: glowScale }}
        >
          <div className="h-[58vw] max-h-[540px] w-[58vw] max-w-[540px] rounded-full bg-[#141416]/[0.055]" />
        </motion.div>

        {/* Top Header Zone — cleanly positioned below fixed StickyNav with dedicated clearance above the orbit rim */}
        <motion.header
          className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center px-5 pt-20 text-center sm:px-6 md:pt-22"
          style={{ opacity: headerOpacity, scale: headerScale }}
        >
          <p className="font-ea-mono text-[10px] font-medium tracking-[0.22em] text-[#FF5035] uppercase sm:text-[11px]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-ea-display text-3xl leading-[0.95] font-black tracking-[-0.04em] text-[#141416] uppercase sm:text-5xl md:text-[3.25rem]">
            {heading}
          </h2>
          <p className="mt-2.5 max-w-[54ch] text-xs leading-relaxed text-[#55565B] sm:text-sm">
            {subtitle}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-[rgb(23_20_18/0.14)] bg-[#F3F3F1]/95 px-3.5 py-1.5 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#141416] uppercase shadow-xs sm:text-[11px]">
              {items.length} {items.length === 1 ? 'Captured Moment' : 'Captured Moments'}
            </span>
            {items.length > 0 && onOpenAll && (
              <button
                type="button"
                onClick={onOpenAll}
                className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[#0A0A0B] px-4 py-1.5 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#F3F3F1] uppercase transition-colors hover:bg-[#FF5035] focus-visible:ring-2 focus-visible:ring-[#FF5035] focus-visible:outline-none sm:text-[11px]"
              >
                <Grid2X2 className="h-3.5 w-3.5" />
                View All Moments
              </button>
            )}
          </div>
        </motion.header>

        {/* Orbital 3D Card Stage */}
        {items.length === 0 ? (
          <div className="relative z-10 mx-auto my-12 max-w-md rounded-2xl border border-[rgb(23_20_18/0.14)] bg-[#F3F3F1] p-8 text-center">
            <p className="font-ea-mono text-xs font-medium tracking-[0.14em] text-[#141416] uppercase">
              Awaiting Captured Moments
            </p>
            <p className="mt-2 text-sm text-[#55565B]">
              Add achievement photographs to <code className="font-ea-mono">public/ACHIEVEMENTS</code> and they will appear automatically here.
            </p>
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={`orbit-collection-${safeCollectionIndex}-${maxPerOrbit}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto relative h-full w-full"
              >
                {cards.map((card) => (
                  <OrbitCard
                    key={card.item.id}
                    card={card}
                    progress={progress}
                    pointer={pointer}
                    isSpreadActive={spread}
                    isMobile={isMobile}
                    isLifted={activeItemIndex === card.globalIndex}
                    onSelect={onSelectItem}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* Bottom Status & Collection Switcher Bar */}
        {items.length > 0 && (
          <div className="relative z-20 flex flex-wrap items-center justify-center gap-3 px-4 pb-4 sm:pb-6">
            {collections.length > 1 ? (
              <div
                aria-label="Orbit photo collections"
                className="inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18/0.14)] bg-[#F3F3F1]/95 px-2 py-1 shadow-sm backdrop-blur-xs"
              >
                <button
                  type="button"
                  onClick={handlePrevCollection}
                  aria-label="Previous photo collection"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {collections.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveCollectionIndex(idx)}
                      aria-label={`Show collection ${idx + 1} of ${collections.length}`}
                      aria-current={idx === safeCollectionIndex ? 'true' : undefined}
                      className={cn(
                        'h-2 rounded-full transition-all',
                        idx === safeCollectionIndex
                          ? 'w-5 bg-[#FF5035]'
                          : 'w-2 bg-[#141416]/25 hover:bg-[#141416]/55'
                      )}
                    />
                  ))}
                </div>
                <span className="pr-1 font-ea-mono text-[10px] tracking-[0.12em] text-[#55565B] uppercase">
                  Set {safeCollectionIndex + 1}/{collections.length}
                </span>
                <button
                  type="button"
                  onClick={handleNextCollection}
                  aria-label="Next photo collection"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <p className="rounded-full border border-[rgb(23_20_18/0.12)] bg-[#F3F3F1]/88 px-3.5 py-1.5 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase backdrop-blur-xs">
                {spread
                  ? 'Click any photograph to inspect full frame'
                  : 'Scroll to expand orbital gallery · Click any frame'}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
