import resumeManifest from '../../data/resumeManifest.generated.json'

export const RESUME_ASSETS = resumeManifest.assets

export function triggerResumeDownload(href: string, filename: string): void {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

let activePrintFrame: HTMLIFrameElement | null = null
let activePrintCleanupTimer: number | null = null

function cleanupPrintFrame(): void {
  if (activePrintCleanupTimer !== null) {
    window.clearTimeout(activePrintCleanupTimer)
    activePrintCleanupTimer = null
  }
  if (activePrintFrame && activePrintFrame.parentNode) {
    activePrintFrame.parentNode.removeChild(activePrintFrame)
  }
  activePrintFrame = null
}

/**
 * Prints the high-resolution rasterized page from the original resume PDF
 * inside an isolated hidden iframe so portfolio chrome is never printed.
 */
export function printResume(): void {
  cleanupPrintFrame()

  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.style.position = 'fixed'
  frame.style.right = '0'
  frame.style.bottom = '0'
  frame.style.width = '0'
  frame.style.height = '0'
  frame.style.border = '0'
  frame.style.opacity = '0'
  frame.style.pointerEvents = 'none'

  const pages = resumeManifest.printPages?.length
    ? resumeManifest.printPages
    : [RESUME_ASSETS.png.href]
  const pageImagesMarkup = pages
    .map(
      (pageHref, idx) =>
        `<div class="resume-print-page"><img src="${window.location.origin}${pageHref}" alt="Manikandan S Resume page ${idx + 1}" /></div>`
    )
    .join('\n')

  frame.srcdoc = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Manikandan_Resume</title>
    <style>
      @page {
        size: A4 portrait;
        margin: 0;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }
      .resume-print-page {
        width: 210mm;
        height: 297mm;
        margin: 0;
        padding: 0;
        page-break-after: always;
        break-after: page;
        overflow: hidden;
      }
      .resume-print-page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    </style>
  </head>
  <body>
    ${pageImagesMarkup}
  </body>
</html>`

  const handleFallback = () => {
    cleanupPrintFrame()
    window.open(RESUME_ASSETS.pdf.href, '_blank', 'noopener,noreferrer')
  }

  frame.addEventListener(
    'load',
    () => {
      const win = frame.contentWindow
      const doc = frame.contentDocument
      if (!win || !doc) {
        handleFallback()
        return
      }

      const imgs = Array.from(doc.querySelectorAll('img'))
      if (imgs.length === 0) {
        handleFallback()
        return
      }

      let printed = false
      const runPrint = () => {
        if (printed || activePrintFrame !== frame) return
        printed = true
        win.focus()
        win.print()
      }

      let loaded = 0
      const onLoad = () => {
        loaded += 1
        if (loaded >= imgs.length) {
          window.setTimeout(runPrint, 60)
        }
      }

      win.addEventListener('afterprint', cleanupPrintFrame, { once: true })

      imgs.forEach((img) => {
        if (img.complete && img.naturalWidth > 0) {
          onLoad()
        } else {
          img.addEventListener('load', onLoad, { once: true })
          img.addEventListener('error', handleFallback, { once: true })
        }
      })
    },
    { once: true }
  )

  document.body.appendChild(frame)
  activePrintFrame = frame

  activePrintCleanupTimer = window.setTimeout(cleanupPrintFrame, 120_000)
}
