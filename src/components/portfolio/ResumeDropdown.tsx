import { lazy, Suspense, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { AnimatePresence, m } from 'motion/react'
import {
  ChevronDown,
  Eye,
  FileCode2,
  FileImage,
  FileText,
  FileType2,
  Printer,
} from 'lucide-react'
import { PenUnderline } from '@/components/ui/henry'
import { RESUME_ASSETS, printResume, triggerResumeDownload } from './resumeHelpers'

const LazyResumePreviewModal = lazy(() =>
  import('./ResumePreviewModal').then((m) => ({ default: m.ResumePreviewModal }))
)

type ResumeActionItem = {
  id: string
  title: string
  description: string
  icon: ReactNode
  badge: string
  badgeBg: string
  onSelect: () => void
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const VIEWPORT_EDGE_PX = 16

export function ResumeDropdown() {
  const [open, setOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [shiftX, setShiftX] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const pendingFocusIndex = useRef<number | null>(null)
  const wasOpenRef = useRef(false)

  const buttonId = useId()
  const menuId = useId()

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus())
    }
  }, [])

  const items: ResumeActionItem[] = [
    {
      id: 'pdf',
      title: 'Download PDF',
      description: 'Original Resume',
      icon: <FileText className='size-4 shrink-0 text-[#cf5f4c]' aria-hidden='true' />,
      badge: 'PDF',
      badgeBg: 'bg-[#f0cfc6]',
      onSelect: () => {
        triggerResumeDownload(RESUME_ASSETS.pdf.href, RESUME_ASSETS.pdf.filename)
        closeMenu(true)
      },
    },
    {
      id: 'docx',
      title: 'Download Word',
      description: 'Editable Resume',
      icon: <FileType2 className='size-4 shrink-0 text-[#5f7290]' aria-hidden='true' />,
      badge: 'DOCX',
      badgeBg: 'bg-[#d6dcdf]',
      onSelect: () => {
        triggerResumeDownload(RESUME_ASSETS.docx.href, RESUME_ASSETS.docx.filename)
        closeMenu(true)
      },
    },
    {
      id: 'txt',
      title: 'Download TXT',
      description: 'ATS-Friendly Resume',
      icon: <FileCode2 className='size-4 shrink-0 text-[#9b722c]' aria-hidden='true' />,
      badge: 'TXT',
      badgeBg: 'bg-[#efdfbf]',
      onSelect: () => {
        triggerResumeDownload(RESUME_ASSETS.txt.href, RESUME_ASSETS.txt.filename)
        closeMenu(true)
      },
    },
    {
      id: 'png',
      title: 'Download PNG',
      description: 'Resume Image',
      icon: <FileImage className='size-4 shrink-0 text-[#4c7e42]' aria-hidden='true' />,
      badge: 'PNG',
      badgeBg: 'bg-[#dbead8]',
      onSelect: () => {
        triggerResumeDownload(RESUME_ASSETS.png.href, RESUME_ASSETS.png.filename)
        closeMenu(true)
      },
    },
    {
      id: 'preview',
      title: 'Preview Resume',
      description: 'Inspect PDF with zoom & fullscreen',
      icon: <Eye className='size-4 shrink-0 text-[#1f1b16]' aria-hidden='true' />,
      badge: 'VIEW',
      badgeBg: 'bg-[#e7dfd2]',
      onSelect: () => {
        closeMenu(false)
        setPreviewOpen(true)
      },
    },
    {
      id: 'print',
      title: 'Print Resume',
      description: 'Print clean A4 layout directly',
      icon: <Printer className='size-4 shrink-0 text-[#1f1b16]' aria-hidden='true' />,
      badge: 'PRINT',
      badgeBg: 'bg-[#e7dfd2]',
      onSelect: () => {
        closeMenu(true)
        printResume()
      },
    },
  ]

  // Keep menu comfortably inside viewport edges on narrow mobile screens
  useLayoutEffect(() => {
    if (!open) {
      setShiftX(0)
      return
    }
    const menu = menuRef.current
    if (!menu) return

    const rect = menu.getBoundingClientRect()
    const overflowRight = Math.max(0, rect.right - (window.innerWidth - VIEWPORT_EDGE_PX))
    const overflowLeft = Math.max(0, VIEWPORT_EDGE_PX - rect.left)
    setShiftX(overflowLeft - overflowRight)
  }, [open])

  // Focus queued item when opening via keyboard
  useEffect(() => {
    if (open && !wasOpenRef.current && pendingFocusIndex.current !== null) {
      const idx = pendingFocusIndex.current
      pendingFocusIndex.current = null
      requestAnimationFrame(() => itemRefs.current[idx]?.focus())
    }
    wasOpenRef.current = open
  }, [open])

  // Outside click and Escape dismissal
  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu(true)
      }
    }

    const handleFocusIn = (event: FocusEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
    }
  }, [open, closeMenu])

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      pendingFocusIndex.current = 0
      setOpen(true)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      pendingFocusIndex.current = items.length - 1
      setOpen(true)
    }
  }

  const handleItemKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (index + 1) % items.length
      itemRefs.current[next]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const prev = (index - 1 + items.length) % items.length
      itemRefs.current[prev]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      itemRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      itemRefs.current[items.length - 1]?.focus()
    }
  }

  return (
    <>
      <div ref={containerRef} className='relative inline-block'>
        <button
          ref={triggerRef}
          id={buttonId}
          type='button'
          data-cursor='cta'
          aria-haspopup='menu'
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45em' }}
          className='nb-link text-nb-ink bg-transparent border-0 text-left'
        >
          <span>Download Resume</span>
          <ChevronDown
            aria-hidden='true'
            className={`size-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
          <PenUnderline className='nb-underline' />
        </button>

        <AnimatePresence>
          {open && (
            <m.div
              ref={menuRef}
              id={menuId}
              role='menu'
              aria-labelledby={buttonId}
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              style={{
                transformOrigin: 'top left',
                translate: `${shiftX}px 0`,
                boxShadow: '0 18px 40px -16px rgb(31 27 22 / 0.36), 0 4px 12px -4px rgb(31 27 22 / 0.08)',
              }}
              className='font-nb-mono absolute left-0 top-[calc(100%+8px)] z-40 w-[min(330px,calc(100vw-2rem))] overflow-hidden rounded-[3px] border border-[#1f1b16]/18 bg-[#faf6ee] text-[#1f1b16]'
            >
              <div className='border-b border-[#cbc1b2] bg-[#f1ebe1]/80 px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#a27b54]'>
                Resume Formats &amp; Tools
              </div>

              <div className='divide-y divide-[#cbc1b2]/60 py-1'>
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[index] = el
                    }}
                    type='button'
                    role='menuitem'
                    onClick={item.onSelect}
                    onKeyDown={(e) => handleItemKeyDown(e, index)}
                    className='group flex w-full min-h-[46px] items-center gap-3 px-3.5 py-2 text-left transition-colors hover:bg-[#efdfbf]/75 focus-visible:bg-[#efdfbf]/85 focus-visible:outline-none'
                  >
                    <span className='flex size-8 shrink-0 items-center justify-center rounded-[2px] border border-[#1f1b16]/10 bg-[#f6e9e0] transition-transform duration-150 group-hover:scale-105'>
                      {item.icon}
                    </span>

                    <span className='min-w-0 flex-1'>
                      <span className='block text-[13px] font-bold leading-tight text-[#1f1b16]'>
                        {item.title}
                      </span>
                      <span className='mt-0.5 block truncate text-[11.5px] leading-tight text-[#4b433a]'>
                        {item.description}
                      </span>
                    </span>

                    <span
                      className={`shrink-0 rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#1f1b16]/80 ${item.badgeBg}`}
                    >
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {previewOpen && (
        <Suspense fallback={null}>
          <LazyResumePreviewModal
            open={previewOpen}
            onClose={() => {
              setPreviewOpen(false)
              requestAnimationFrame(() => triggerRef.current?.focus())
            }}
          />
        </Suspense>
      )}
    </>
  )
}
