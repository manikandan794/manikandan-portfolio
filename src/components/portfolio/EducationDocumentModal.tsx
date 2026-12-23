import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Download, ExternalLink, Maximize2, Minimize2, RotateCcw, ShieldAlert, ShieldCheck, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { EducationCertificateDoc, EducationOfferPreview } from '@/data/education'
import { sanitizeHref } from '@/lib/urlSafety'

export type EducationModalState =
  | { kind: 'certificates'; title: string; items: EducationCertificateDoc[] }
  | { kind: 'offer'; offer: EducationOfferPreview }
  | null

interface EducationDocumentModalProps {
  state: EducationModalState
  onClose: () => void
}

const CSS = `
[data-edu-modal] {
  color-scheme: light;
  overscroll-behavior: contain;
}
[data-edu-modal]::backdrop {
  background: rgb(20 20 22 / 0.62);
  backdrop-filter: blur(5px);
  overscroll-behavior: contain;
}
`

function triggerDownload(href: string, filename: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function EducationDocumentModal({ state, onClose }: EducationDocumentModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (state) {
      setActiveIndex(0)
      setZoom(1)
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      if (document.fullscreenElement === dialog) {
        document.exitFullscreen().catch(() => {})
      }
      setIsFullscreen(false)
      dialog.close()
    }
  }, [state])

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === dialogRef.current)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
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
        // Fallback CSS expansion
      }
    }
    setIsFullscreen((prev) => !prev)
  }, [])

  if (!state) {
    return (
      <>
        <style>{CSS}</style>
        <dialog ref={dialogRef} data-edu-modal="" aria-labelledby={titleId} className="hidden" />
      </>
    )
  }

  const isCertificates = state.kind === 'certificates'
  const currentCert = isCertificates ? state.items[activeIndex] ?? state.items[0] : null
  const currentOfferPage = !isCertificates ? state.offer.pages[activeIndex] ?? state.offer.pages[0] : null

  const activeImage = isCertificates ? currentCert!.previewImage : currentOfferPage!.image
  const activeAlt = isCertificates ? currentCert!.title : currentOfferPage!.alt
  const downloadHref = isCertificates ? currentCert!.downloadUrl : state.offer.downloadPdfUrl
  const downloadName = isCertificates ? currentCert!.downloadName : state.offer.downloadPdfName

  return (
    <>
      <style>{CSS}</style>
      <dialog
        ref={dialogRef}
        data-edu-modal=""
        aria-labelledby={titleId}
        onCancel={(e) => {
          e.preventDefault()
          onClose()
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) onClose()
        }}
        className={
          isFullscreen
            ? 'fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-[#E9E8E4] p-0 text-[#141416]'
            : 'm-auto h-[min(92dvh,900px)] max-h-[92dvh] w-[min(95vw,1040px)] max-w-[95vw] overflow-hidden rounded-[6px] border border-[#141416]/20 bg-[#E9E8E4] p-0 text-[#141416] shadow-2xl'
        }
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141416]/14 bg-[#F3F3F1] px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <h3 id={titleId} className="truncate font-ea-display text-base font-black tracking-[-0.02em] text-[#141416] sm:text-lg">
                {isCertificates ? currentCert!.title : state.offer.title}
              </h3>
              <p className="truncate font-ea-mono text-[11px] text-[#55565B]">
                {isCertificates
                  ? `${currentCert!.subtitle} · Issued ${currentCert!.issueDate}`
                  : state.offer.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="inline-flex items-center rounded-full border border-[#141416]/16 bg-[#E9E8E4] p-0.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.2).toFixed(2))))}
                  disabled={zoom <= 0.85}
                  aria-label="Zoom out"
                  className="inline-flex size-7 items-center justify-center rounded-full text-[#141416] hover:bg-white disabled:opacity-40"
                >
                  <ZoomOut className="size-3.5" />
                </button>
                <span className="min-w-[3rem] px-1 text-center font-ea-mono text-[11px] font-medium">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
                  disabled={zoom >= 2.2}
                  aria-label="Zoom in"
                  className="inline-flex size-7 items-center justify-center rounded-full text-[#141416] hover:bg-white disabled:opacity-40"
                >
                  <ZoomIn className="size-3.5" />
                </button>
                {zoom !== 1 && (
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    aria-label="Reset zoom"
                    className="inline-flex size-7 items-center justify-center rounded-full text-[#55565B] hover:bg-white hover:text-[#141416]"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#141416]/18 bg-white px-2.5 font-ea-mono text-[11px] font-medium text-[#141416] hover:border-[#141416]"
              >
                {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
                <span className="hidden md:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
              </button>

              <button
                type="button"
                onClick={() => triggerDownload(downloadHref, downloadName)}
                className="inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-[#0A0A0B] px-3 font-ea-mono text-[11px] font-medium text-[#F3F3F1] hover:bg-[#141416]"
              >
                <Download className="size-3.5" />
                <span>Download PDF</span>
              </button>

              {isCertificates && currentCert?.verifyUrl && (
                <a
                  href={sanitizeHref(currentCert.verifyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#141416]/18 bg-white px-2.5 font-ea-mono text-[11px] font-medium text-[#141416] hover:border-[#141416]"
                >
                  <ShieldCheck className="size-3.5 text-[#0F9D58]" />
                  <span>Verify</span>
                </a>
              )}

              <a
                href={sanitizeHref(downloadHref)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open original PDF in new tab"
                className="inline-flex size-8 items-center justify-center rounded-[4px] border border-[#141416]/18 bg-white text-[#141416] hover:border-[#141416]"
              >
                <ExternalLink className="size-3.5" />
              </a>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close viewer"
                className="inline-flex size-8 items-center justify-center rounded-[4px] border border-[#141416]/20 bg-[#0A0A0B] text-[#F3F3F1] hover:bg-[#141416]"
              >
                <X className="size-4" />
              </button>
            </div>
          </header>

          {/* Switcher strip for multi-certificate (NxtWave) or multi-page (Offer Letter) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141416]/12 bg-[#E9E8E4] px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {isCertificates
                ? state.items.map((cert, i) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => {
                        setActiveIndex(i)
                        setZoom(1)
                      }}
                      className={`rounded-full border px-3 py-1 font-ea-mono text-[11px] font-medium transition-colors ${
                        activeIndex === i
                          ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1]'
                          : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416]'
                      }`}
                    >
                      0{i + 1} · {cert.title}
                    </button>
                  ))
                : state.offer.pages.map((pg, i) => (
                    <button
                      key={pg.label}
                      type="button"
                      onClick={() => {
                        setActiveIndex(i)
                        setZoom(1)
                      }}
                      className={`rounded-full border px-3 py-1 font-ea-mono text-[11px] font-medium transition-colors ${
                        activeIndex === i
                          ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1]'
                          : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416]'
                      }`}
                    >
                      {pg.label}
                    </button>
                  ))}
            </div>

            {!isCertificates && (
              <p className="inline-flex items-center gap-1.5 font-ea-mono text-[10px] text-[#55565B]">
                <ShieldAlert className="size-3.5 shrink-0 text-[#141416]" />
                <span>{state.offer.redactionNotice}</span>
              </p>
            )}
          </div>

          {/* High-resolution scrollable viewer stage */}
          <div className="flex-1 overflow-auto bg-[#DCDAD4] p-4 sm:p-6" style={{ overscrollBehavior: 'contain' }}>
            <div className="mx-auto flex w-fit flex-col items-center">
              <img
                src={activeImage}
                alt={activeAlt}
                style={{ width: `${Math.round(Math.min(860, window.innerWidth * 0.86) * zoom)}px`, maxWidth: 'none' }}
                className="block h-auto rounded-[3px] border border-[#141416]/15 bg-white shadow-xl"
              />
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
