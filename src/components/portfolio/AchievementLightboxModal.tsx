import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderGit2,
  RotateCcw,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TouchEvent } from 'react'
import type { AchievementManifestItem } from '@/data/achievementsMetadata'
import type { OrbitOriginRect } from '@/components/ui/cinematic-orbit-hero'
import { splitBalancedCollections } from '@/lib/achievementsOrbit'
import { cn } from '@/lib/utils'

interface AchievementLightboxModalProps {
  items: AchievementManifestItem[]
  selectedIndex: number | null
  originRect?: OrbitOriginRect | null
  onClose: () => void
  onChangeIndex: (nextIndex: number) => void
}

export function AchievementLightboxModal({
  items,
  selectedIndex,
  originRect = null,
  onClose,
  onChangeIndex,
}: AchievementLightboxModalProps) {
  const [zoom, setZoom] = useState(1)
  const touchStartX = useRef<number | null>(null)
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null)
  const isOpen = selectedIndex !== null && items[selectedIndex] !== undefined
  const activeItem = isOpen ? items[selectedIndex] : null

  useEffect(() => {
    setZoom(1)
  }, [selectedIndex])

  useEffect(() => {
    if (!isOpen || selectedIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((selectedIndex - 1 + items.length) % items.length)
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((selectedIndex + 1) % items.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, items.length, onChangeIndex, onClose, selectedIndex])

  if (typeof document === 'undefined') return null

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      pinchStartRef.current = { dist: Math.hypot(dx, dy), zoom }
      touchStartX.current = null
      return
    }
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      if (pinchStartRef.current.dist > 10) {
        const nextZoom = Math.min(
          2.5,
          Math.max(1, Number((pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist)).toFixed(2)))
        )
        setZoom(nextZoom)
      }
    }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null
    }
    if (touchStartX.current === null || selectedIndex === null || zoom > 1.05) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) < 48) return
    if (delta > 0) {
      onChangeIndex((selectedIndex - 1 + items.length) % items.length)
    } else {
      onChangeIndex((selectedIndex + 1) % items.length)
    }
  }

  const handleRelatedCertificate = () => {
    const certId = activeItem?.relatedCertificateId
    onClose()
    window.setTimeout(() => {
      const target = document.getElementById('certificates')
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (certId) {
        window.dispatchEvent(
          new CustomEvent('portfolio:open-certificate', { detail: certId })
        )
      }
    }, 200)
  }

  const handleRelatedEducation = () => {
    const milestoneId = activeItem?.relatedEducationMilestoneId
    onClose()
    window.setTimeout(() => {
      const target = document.getElementById('education')
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (milestoneId) {
        window.dispatchEvent(
          new CustomEvent('portfolio:select-education-milestone', { detail: milestoneId })
        )
      }
    }, 200)
  }

  // Lift animation vector from clicked orbital photograph to viewport center
  const liftOrigin =
    originRect && typeof window !== 'undefined'
      ? {
          x: originRect.left + originRect.width / 2 - window.innerWidth / 2,
          y: originRect.top + originRect.height / 2 - window.innerHeight / 2,
          scale: Math.max(
            0.22,
            Math.min(originRect.width / Math.min(window.innerWidth * 0.72, 760), 0.55)
          ),
        }
      : { x: 0, y: 18, scale: 0.94 }

  return createPortal(
    <AnimatePresence>
      {isOpen && activeItem && selectedIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0A0A0B]/78 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{
              opacity: 0,
              x: liftOrigin.x,
              y: liftOrigin.y,
              scale: liftOrigin.scale,
            }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              x: liftOrigin.x,
              y: liftOrigin.y,
              scale: liftOrigin.scale,
            }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#F3F3F1]/18 bg-[#E9E8E4] text-[#141416] shadow-2xl"
          >
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgb(23_20_18/0.12)] bg-[#F3F3F1] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="font-ea-mono text-[11px] font-medium tracking-[0.16em] text-[#FF5035] uppercase">
                  Moment {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
                <span className="hidden font-ea-mono text-[11px] text-[#55565B] sm:inline">
                  {activeItem.width} × {activeItem.height}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={zoom <= 1}
                  aria-label="Zoom out"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4]/70 text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1] disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center font-ea-mono text-[11px] font-medium text-[#141416]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                  disabled={zoom >= 2.5}
                  aria-label="Zoom in"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4]/70 text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1] disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {zoom > 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    aria-label="Reset zoom"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4]/70 text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}

                <span className="mx-1 h-5 w-px bg-[rgb(23_20_18/0.15)]" aria-hidden />

                <button
                  type="button"
                  onClick={() =>
                    onChangeIndex((selectedIndex - 1 + items.length) % items.length)
                  }
                  aria-label="Previous photograph"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4]/70 text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((selectedIndex + 1) % items.length)}
                  aria-label="Next photograph"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4]/70 text-[#141416] transition-colors hover:bg-[#0A0A0B] hover:text-[#F3F3F1]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close photograph viewer"
                  className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0A0A0B] text-[#F3F3F1] transition-colors hover:bg-[#FF5035]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body: Uncropped Photo Stage + Optional Verified Details Sidebar */}
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row">
              <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-[#0A0A0B] p-4 sm:min-h-[420px] sm:p-6">
                <img
                  src={activeItem.fullSrc}
                  alt={activeItem.alt}
                  width={activeItem.width}
                  height={activeItem.height}
                  style={{ transform: `scale(${zoom})` }}
                  className="max-h-[68vh] w-auto max-w-full origin-center rounded-lg border border-[#F3F3F1]/15 object-contain transition-transform duration-200 ease-out"
                />
              </div>

              {activeItem.hasVerifiedMetadata && (
                <aside className="flex w-full shrink-0 flex-col justify-between gap-5 border-t border-[rgb(23_20_18/0.12)] bg-[#F3F3F1] p-5 lg:w-[340px] lg:border-t-0 lg:border-l xl:w-[380px]">
                  <div className="space-y-4">
                    <div>
                      {(activeItem.achievement || activeItem.category) && (
                        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5035]/12 px-3 py-1 font-ea-mono text-[10px] font-medium tracking-[0.14em] text-[#FF5035] uppercase">
                          <Award className="h-3 w-3" />
                          {activeItem.achievement ?? activeItem.category}
                          {activeItem.prizeAmount ? ` · ${activeItem.prizeAmount}` : ''}
                        </p>
                      )}
                      {activeItem.title && (
                        <h3 className="mt-2.5 font-ea-display text-2xl leading-tight font-black tracking-[-0.03em] text-[#141416]">
                          {activeItem.title}
                        </h3>
                      )}
                    </div>

                    {activeItem.description && (
                      <p className="text-sm leading-relaxed text-[#55565B]">
                        {activeItem.description}
                      </p>
                    )}

                    <dl className="space-y-2.5 border-t border-[rgb(23_20_18/0.1)] pt-4 text-xs">
                      {activeItem.eventName && (
                        <div className="flex items-start gap-2.5">
                          <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Event
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.eventName}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.institution && (
                        <div className="flex items-start gap-2.5">
                          <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Institution
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.institution}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.organizedBy && (
                        <div className="flex items-start gap-2.5">
                          <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Organized by
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.organizedBy}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.status && (
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Status
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.status}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.expectedStart && (
                        <div className="flex items-start gap-2.5">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Expected Training Start
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.expectedStart}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.eventDate && (
                        <div className="flex items-start gap-2.5">
                          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Date
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.eventDate}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.projectName && (
                        <div className="flex items-start gap-2.5">
                          <FolderGit2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Project
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.projectName}
                            </dd>
                          </div>
                        </div>
                      )}
                      {activeItem.role && (
                        <div className="flex items-start gap-2.5">
                          <UserCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#55565B]" />
                          <div>
                            <dt className="font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                              Role
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#141416]">
                              {activeItem.role}
                            </dd>
                          </div>
                        </div>
                      )}
                    </dl>

                    {activeItem.skills && activeItem.skills.length > 0 && (
                      <div className="border-t border-[rgb(23_20_18/0.1)] pt-4">
                        <p className="mb-2 font-ea-mono text-[10px] tracking-[0.14em] text-[#55565B] uppercase">
                          Key Skills
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {activeItem.skills.map((skill) => (
                            <li
                              key={skill}
                              className="rounded-full border border-[rgb(23_20_18/0.14)] bg-[#E9E8E4] px-2.5 py-1 font-ea-mono text-[10px] font-medium text-[#141416]"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {activeItem.relatedCertificateId && (
                    <button
                      type="button"
                      onClick={handleRelatedCertificate}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0A0A0B] px-4 py-2.5 font-ea-mono text-xs font-medium tracking-[0.14em] text-[#F3F3F1] uppercase transition-colors hover:bg-[#FF5035]"
                    >
                      Related Certificate
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}

                  {activeItem.relatedEducationMilestoneId && (
                    <button
                      type="button"
                      onClick={handleRelatedEducation}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0A0A0B] px-4 py-2.5 font-ea-mono text-xs font-medium tracking-[0.14em] text-[#F3F3F1] uppercase transition-colors hover:bg-[#FF5035]"
                    >
                      {activeItem.relatedEducationCtaLabel ?? 'View Training Details'}
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}
                </aside>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}

interface ViewAllMomentsModalProps {
  items: AchievementManifestItem[]
  open: boolean
  onClose: () => void
  onSelectMoment: (globalIndex: number) => void
}

export function ViewAllMomentsModal({
  items,
  open,
  onClose,
  onSelectMoment,
}: ViewAllMomentsModalProps) {
  const [selectedSet, setSelectedSet] = useState<'all' | number>('all')
  const collections = splitBalancedCollections(items, 10)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  if (typeof document === 'undefined') return null

  const visibleEntries =
    selectedSet === 'all'
      ? items.map((item, idx) => ({ item, globalIndex: idx }))
      : (() => {
          let offset = 0
          for (let i = 0; i < selectedSet; i += 1) {
            offset += collections[i]?.length ?? 0
          }
          return (collections[selectedSet] ?? []).map((item, i) => ({
            item,
            globalIndex: offset + i,
          }))
        })()

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="All Captured Recognition Moments"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[990] flex items-center justify-center bg-[#0A0A0B]/74 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#F3F3F1]/20 bg-[#E9E8E4] text-[#141416] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgb(23_20_18/0.12)] bg-[#F3F3F1] px-5 py-4">
              <div>
                <p className="font-ea-mono text-[10px] font-medium tracking-[0.18em] text-[#FF5035] uppercase">
                  04 / ARCHIVAL GALLERY
                </p>
                <h3 className="mt-1 font-ea-display text-2xl font-black tracking-[-0.03em] text-[#141416] uppercase">
                  All Captured Moments ({items.length})
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {collections.length > 1 && (
                  <div className="flex items-center gap-1 rounded-full border border-[rgb(23_20_18/0.12)] bg-[#E9E8E4] p-1">
                    <button
                      type="button"
                      onClick={() => setSelectedSet('all')}
                      className={cn(
                        'rounded-full px-3 py-1 font-ea-mono text-[10px] uppercase transition-colors',
                        selectedSet === 'all'
                          ? 'bg-[#0A0A0B] text-[#F3F3F1]'
                          : 'text-[#55565B] hover:text-[#141416]'
                      )}
                    >
                      All
                    </button>
                    {collections.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedSet(idx)}
                        className={cn(
                          'rounded-full px-3 py-1 font-ea-mono text-[10px] uppercase transition-colors',
                          selectedSet === idx
                            ? 'bg-[#0A0A0B] text-[#F3F3F1]'
                            : 'text-[#55565B] hover:text-[#141416]'
                        )}
                      >
                        Set {idx + 1}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close all moments gallery"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A0A0B] text-[#F3F3F1] transition-colors hover:bg-[#FF5035]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleEntries.map(({ item, globalIndex }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onClose()
                      onSelectMoment(globalIndex)
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#F3F3F1] bg-[#F3F3F1] p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#FF5035]/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#FF5035] focus-visible:outline-none"
                  >
                    <div className="flex h-52 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E9E8E4]/75 p-2">
                      <img
                        src={item.previewSrc}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full rounded-md object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-3 px-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-ea-mono text-[10px] tracking-[0.14em] text-[#FF5035] uppercase">
                          Moment {String(globalIndex + 1).padStart(2, '0')}
                        </span>
                        {item.eventDate && (
                          <span className="font-ea-mono text-[10px] text-[#55565B]">
                            {item.eventDate}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 font-ea-sans text-sm font-semibold text-[#141416]">
                        {item.title || `Captured Moment ${globalIndex + 1}`}
                      </p>
                      {item.institution && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#55565B]">
                          {item.institution}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
