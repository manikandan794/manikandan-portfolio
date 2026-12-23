export const RESUME_ASSETS = {
  pdf: {
    href: '/resume/Manikandan_Resume.pdf',
    filename: 'Manikandan_Resume.pdf',
  },
  docx: {
    href: '/resume/Manikandan_Resume.docx',
    filename: 'Manikandan_Resume.docx',
  },
  txt: {
    href: '/resume/Manikandan_Resume.txt',
    filename: 'Manikandan_Resume.txt',
  },
  png: {
    href: '/resume/Manikandan_Resume.png',
    filename: 'Manikandan_Resume.png',
  },
} as const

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

  const imgSrc = `${window.location.origin}${RESUME_ASSETS.png.href}`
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
      img {
        display: block;
        width: 100%;
        height: auto;
        page-break-after: avoid;
      }
    </style>
  </head>
  <body>
    <img id="resume-sheet" src="${imgSrc}" alt="S. Manikandan Resume" />
    <script>
      (function () {
        var printed = false;
        function runPrint() {
          if (printed) return;
          printed = true;
          window.focus();
          window.print();
        }
        var img = document.getElementById('resume-sheet');
        if (img && img.complete && img.naturalWidth > 0) {
          setTimeout(runPrint, 60);
        } else if (img) {
          img.addEventListener('load', function () { setTimeout(runPrint, 60); }, { once: true });
          img.addEventListener('error', function () { window.parent.postMessage('resume-print-fallback', '*'); }, { once: true });
        }
      })();
    </script>
  </body>
</html>`

  const handleFallbackMessage = (event: MessageEvent) => {
    if (event.data === 'resume-print-fallback') {
      window.removeEventListener('message', handleFallbackMessage)
      cleanupPrintFrame()
      window.open(RESUME_ASSETS.pdf.href, '_blank', 'noopener,noreferrer')
    }
  }

  window.addEventListener('message', handleFallbackMessage)
  document.body.appendChild(frame)
  activePrintFrame = frame

  frame.contentWindow?.addEventListener(
    'afterprint',
    () => {
      window.removeEventListener('message', handleFallbackMessage)
      cleanupPrintFrame()
    },
    { once: true }
  )

  activePrintCleanupTimer = window.setTimeout(() => {
    window.removeEventListener('message', handleFallbackMessage)
    cleanupPrintFrame()
  }, 120_000)
}
