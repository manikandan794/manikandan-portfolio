import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Download, ExternalLink, Maximize2, Minimize2, Printer, X, ZoomIn, ZoomOut } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { RESUME_ASSETS, printResume, triggerResumeDownload } from './resumeHelpers'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

interface ResumePreviewModalProps {
  open: boolean
  onClose: () => void
}

const MIN_ZOOM = 0.6
const MAX_ZOOM = 2.0
const ZOOM_STEP = 0.15

const MODAL_CSS = `
[data-resume-modal] {
  color-scheme: light;
  overscroll-behavior: contain;
}
[data-resume-modal]::backdrop {
  background: rgb(31 27 22 / 0.62);
  backdrop-filter: blur(4px);
  overscroll-behavior: contain;
}
[data-pixel-cursor] [data-resume-modal],
[data-pixel-cursor] [data-resume-modal] *,
[data-resume-modal],
[data-resume-modal] * {
  cursor: auto;
}
[data-pixel-cursor] [data-resume-modal] button,
[data-pixel-cursor] [data-resume-modal] a,
[data-resume-modal] button,
[data-resume-modal] a {
  cursor: pointer;
}
[data-pixel-cursor] [data-resume-modal] button:disabled,
[data-resume-modal] button:disabled {
  cursor: not-allowed;
}
`

export function ResumePreviewModal({ open, onClose }: ResumePreviewModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)

  const [zoom, setZoom] = useState(1)
  const [pageCount, setPageCount] = useState(1)
  const [loading, setLoading] = useState(false)
  const [useImageFallback, setUseImageFallback] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [stageWidth, setStageWidth] = useState(820)

  const pdfDocRef = useRef<PDFDocumentProxy | null>(null)
  const renderTasksRef = useRef<RenderTask[]>([])

  // Sync native <dialog> top-layer state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) {
        dialog.showModal()
      }
      setZoom(1)
      setUseImageFallback(false)
    } else if (dialog.open) {
      if (document.fullscreenElement === dialog) {
        document.exitFullscreen().catch(() => {})
      }
      setIsFullscreen(false)
      dialog.close()
    }
  }, [open])

  // Track Fullscreen API state (with graceful CSS expanded fallback if browser rejects Fullscreen API)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === dialogRef.current)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  // Track modal viewport width for responsive page fitting
  useEffect(() => {
    if (!open) return
    const stage = stageRef.current
    if (!stage) return

    const updateWidth = () => {
      const nextWidth = stage.clientWidth
      if (nextWidth > 0) setStageWidth(nextWidth)
    }
    updateWidth()

    const observer = new ResizeObserver(updateWidth)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [open, isFullscreen])

  // Load original PDF document when modal opens
  useEffect(() => {
    if (!open) return

    let cancelled = false
    setLoading(true)
    setUseImageFallback(false)

    const loadingTask = pdfjsLib.getDocument({ url: RESUME_ASSETS.pdf.href })

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          doc.cleanup(false)
          return
        }
        pdfDocRef.current = doc
        setPageCount(doc.numPages)
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) {
          setUseImageFallback(true)
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
      loadingTask.destroy().catch(() => {})
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup(false)
        pdfDocRef.current = null
      }
    }
  }, [open])

  // Render crisp vector canvases whenever zoom, stage width, or loaded PDF changes
  useEffect(() => {
    const doc = pdfDocRef.current
    const host = canvasHostRef.current
    if (!open || !doc || !host || useImageFallback) return

    let cancelled = false
    renderTasksRef.current.forEach((task) => {
      try {
        task.cancel()
      } catch {
        // Ignore already finished tasks
      }
    })
    renderTasksRef.current = []

    const renderPages = async () => {
      const horizontalPadding = stageWidth < 640 ? 24 : 48
      const baseCssWidth = Math.min(794, Math.max(260, stageWidth - horizontalPadding))
      const targetCssWidth = Math.round(baseCssWidth * zoom)
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)

      const nextCanvases: HTMLCanvasElement[] = []

      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
        if (cancelled) return
        const page = await doc.getPage(pageNumber)
        if (cancelled) return

        const unscaled = page.getViewport({ scale: 1 })
        const displayScale = targetCssWidth / unscaled.width
        const targetCssHeight = Math.round(unscaled.height * displayScale)
        const renderViewport = page.getViewport({ scale: displayScale * pixelRatio })

        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.floor(renderViewport.width))
        canvas.height = Math.max(1, Math.floor(renderViewport.height))
        canvas.style.width = `${targetCssWidth}px`
        canvas.style.height = `${targetCssHeight}px`
        canvas.style.display = 'block'
        canvas.style.backgroundColor = '#ffffff'
        canvas.style.boxShadow = '0 18px 42px -18px rgb(31 27 22 / 0.35), 0 0 0 1px rgb(31 27 22 / 0.12)'
        canvas.style.borderRadius = '2px'
        canvas.setAttribute('aria-label', `Resume page ${pageNumber} of ${doc.numPages}`)

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          setUseImageFallback(true)
          return
        }

        const task = page.render({ canvas, canvasContext: ctx, viewport: renderViewport })
        renderTasksRef.current.push(task)
        try {
          await task.promise
        } catch (err) {
          const name = err instanceof Error ? err.name : ''
          if (name === 'RenderingCancelledException' || cancelled) return
          setUseImageFallback(true)
          return
        }

        nextCanvases.push(canvas)
      }

      if (!cancelled && canvasHostRef.current) {
        canvasHostRef.current.replaceChildren(...nextCanvases)
      }
    }

    renderPages().catch(() => {
      if (!cancelled) setUseImageFallback(true)
    })

    return () => {
      cancelled = true
      renderTasksRef.current.forEach((task) => {
        try {
          task.cancel()
        } catch {
          // Ignore
        }
      })
      renderTasksRef.current = []
    }
  }, [open, loading, zoom, stageWidth, useImageFallback])

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))))
  }, [])

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))))
  }, [])

  const handleResetZoom = useCallback(() => {
    setZoom(1)
  }, [])

  const handleToggleFullscreen = useCallback(async () => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (document.fullscreenElement === dialog) {
      await document.exitFullscreen().catch(() => {})
      setIsFullscreen(false)
      return
    }

    if (dialog.requestFullscreen) {
      try {
        await dialog.requestFullscreen()
        setIsFullscreen(true)
        return
      } catch {
        // Fallback to expanded dialog sizing if browser blocks native fullscreen
      }
    }
    setIsFullscreen((prev) => !prev)
  }, [])

  // Keyboard zoom shortcuts inside open modal
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        handleZoomIn()
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault()
        handleZoomOut()
      } else if (event.key === '0') {
        event.preventDefault()
        handleResetZoom()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, handleZoomIn, handleZoomOut, handleResetZoom])

  const fallbackImgWidth = Math.round(Math.min(794, Math.max(260, stageWidth - (stageWidth < 640 ? 24 : 48))) * zoom)
  const zoomPercent = Math.round(zoom * 100)

  return (
    <>
      <style>{MODAL_CSS}</style>
      <dialog
        ref={dialogRef}
        data-resume-modal=''
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            onClose()
          }
        }}
        className={
          isFullscreen
            ? 'fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-[#f6e9e0] p-0 text-[#1f1b16] shadow-none'
            : 'm-auto h-[min(92dvh,920px)] max-h-[92dvh] w-[min(95vw,980px)] max-w-[95vw] overflow-hidden rounded-[4px] border border-[#1f1b16]/20 bg-[#f6e9e0] p-0 text-[#1f1b16] shadow-[0_28px_72px_-20px_rgba(31,27,22,0.5)]'
        }
        style={{ fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace" }}
      >
        <div className='flex h-full flex-col'>
          {/* Notebook-styled sticky modal header */}
          <header className='flex flex-wrap items-center justify-between gap-3 border-b border-[#cbc1b2] bg-[#faf6ee] px-3.5 py-2.5 sm:px-5 sm:py-3'>
            <div className='min-w-0'>
              <h3 id={titleId} className='truncate text-sm font-bold tracking-tight text-[#1f1b16] sm:text-base'>
                Manikandan_Resume.pdf
              </h3>
              <p className='text-[11px] uppercase tracking-[0.12em] text-[#a27b54]'>
                Original PDF Preview • {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
              </p>
            </div>

            <div className='flex flex-wrap items-center gap-1.5 sm:gap-2'>
              {/* Zoom controls */}
              <div
                role='group'
                aria-label='Zoom controls'
                className='inline-flex items-center rounded-[2px] border border-[#1f1b16]/18 bg-[#f6e9e0]/70'
              >
                <button
                  type='button'
                  onClick={handleZoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label='Zoom out'
                  title='Zoom out (-)'
                  className='inline-flex size-8 items-center justify-center text-[#1f1b16] transition-colors hover:bg-[#efdfbf] disabled:opacity-40'
                >
                  <ZoomOut className='size-4' />
                </button>
                <button
                  type='button'
                  onClick={handleResetZoom}
                  aria-label={`Zoom ${zoomPercent} percent, click to reset`}
                  title='Reset zoom (0)'
                  className='min-w-[3.25rem] border-x border-[#1f1b16]/12 px-2 py-1 text-center text-xs font-bold text-[#1f1b16] transition-colors hover:bg-[#efdfbf]'
                >
                  {zoomPercent}%
                </button>
                <button
                  type='button'
                  onClick={handleZoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label='Zoom in'
                  title='Zoom in (+)'
                  className='inline-flex size-8 items-center justify-center text-[#1f1b16] transition-colors hover:bg-[#efdfbf] disabled:opacity-40'
                >
                  <ZoomIn className='size-4' />
                </button>
              </div>

              {/* Fullscreen toggle */}
              <button
                type='button'
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className='inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#1f1b16]/18 bg-[#faf6ee] px-2.5 text-xs font-bold text-[#1f1b16] transition-colors hover:bg-[#efdfbf]'
              >
                {isFullscreen ? <Minimize2 className='size-3.5' /> : <Maximize2 className='size-3.5' />}
                <span className='hidden md:inline'>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
              </button>

              {/* Download original PDF */}
              <button
                type='button'
                onClick={() => triggerResumeDownload(RESUME_ASSETS.pdf.href, RESUME_ASSETS.pdf.filename)}
                aria-label='Download PDF resume'
                className='inline-flex h-8 items-center gap-1.5 rounded-[2px] bg-[#1f1b16] px-3 text-xs font-bold text-[#f6e9e0] transition-colors hover:bg-[#2e2821]'
              >
                <Download className='size-3.5' />
                <span>Download</span>
              </button>

              {/* Print */}
              <button
                type='button'
                onClick={printResume}
                aria-label='Print resume'
                title='Print resume'
                className='inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#1f1b16]/18 bg-[#faf6ee] px-2.5 text-xs font-bold text-[#1f1b16] transition-colors hover:bg-[#efdfbf]'
              >
                <Printer className='size-3.5' />
                <span className='hidden sm:inline'>Print</span>
              </button>

              {/* Open raw PDF tab */}
              <a
                href={RESUME_ASSETS.pdf.href}
                target='_blank'
                rel='noopener noreferrer'
                aria-label='Open PDF in new tab'
                title='Open PDF in new tab'
                className='inline-flex size-8 items-center justify-center rounded-[2px] border border-[#1f1b16]/18 bg-[#faf6ee] text-[#1f1b16] transition-colors hover:bg-[#efdfbf]'
              >
                <ExternalLink className='size-3.5' />
              </a>

              {/* Close modal */}
              <button
                type='button'
                onClick={onClose}
                aria-label='Close preview'
                title='Close (Esc)'
                className='inline-flex size-8 items-center justify-center rounded-[2px] border border-[#1f1b16]/22 bg-[#f0cfc6]/60 text-[#1f1b16] transition-colors hover:bg-[#f0cfc6]'
              >
                <X className='size-4' />
              </button>
            </div>
          </header>

          {/* Scrollable zoom stage */}
          <div
            ref={stageRef}
            className='flex-1 overflow-auto bg-[#e9ded2] px-3 py-5 sm:px-6 sm:py-7'
            style={{ overscrollBehavior: 'contain' }}
          >
            {loading && !useImageFallback && (
              <div className='mx-auto flex max-w-[794px] flex-col items-center justify-center rounded-[2px] border border-[#cbc1b2] bg-[#faf6ee] py-24 text-sm text-[#4b433a]'>
                Loading original PDF preview…
              </div>
            )}

            {!useImageFallback ? (
              <div
                ref={canvasHostRef}
                className='mx-auto flex w-fit flex-col items-center gap-6'
              />
            ) : (
              <div className='mx-auto flex w-fit flex-col items-center'>
                <img
                  src={RESUME_ASSETS.png.href}
                  alt='S. Manikandan Original Resume PDF Preview'
                  style={{ width: `${fallbackImgWidth}px` }}
                  className='block h-auto rounded-[2px] bg-white shadow-[0_18px_42px_-18px_rgba(31,27,22,0.35),0_0_0_1px_rgba(31,27,22,0.12)]'
                />
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
