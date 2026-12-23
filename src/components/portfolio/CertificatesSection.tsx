import { useEffect, useMemo, useState } from 'react'
import PictureRailGallery, { type PictureRailItem } from '@/components/ui/picture-rail-gallery'
import {
  CERTIFICATE_CATEGORIES,
  CERTIFICATES_GALLERY_DATA,
  type CertificateCategory,
} from '@/data/certificates'

const CATEGORY_COUNTS: Record<'All' | CertificateCategory, number> = {
  All: CERTIFICATES_GALLERY_DATA.length,
  Achievements: CERTIFICATES_GALLERY_DATA.filter((c) => c.category === 'Achievements').length,
  Certifications: CERTIFICATES_GALLERY_DATA.filter((c) => c.category === 'Certifications').length,
  Participation: CERTIFICATES_GALLERY_DATA.filter((c) => c.category === 'Participation').length,
}

export function CertificatesSection() {
  const [category, setCategory] = useState<'All' | CertificateCategory>('All')
  const [openRequest, setOpenRequest] = useState<{ id: string; nonce: number } | null>(null)

  useEffect(() => {
    const onOpenCertificate = (event: Event) => {
      const custom = event as CustomEvent<string>
      if (!custom.detail) return
      setCategory('All')
      setOpenRequest({ id: custom.detail, nonce: Date.now() })
    }
    window.addEventListener('portfolio:open-certificate', onOpenCertificate)
    return () => window.removeEventListener('portfolio:open-certificate', onOpenCertificate)
  }, [])

  const railItems = useMemo<PictureRailItem[]>(() => {
    const filtered =
      category === 'All'
        ? CERTIFICATES_GALLERY_DATA
        : CERTIFICATES_GALLERY_DATA.filter((item) => item.category === category)

    return filtered.map((item) => ({
      id: item.id,
      title: item.title,
      artist: item.issuer,
      year: item.year,
      image: item.thumbnailPath,
      highResImage: item.highResPath,
      aspect: item.aspectRatio,
      frame: 'black',
      mat: true,
      drop: item.drop,
      tag: item.tag,
      details: item.details,
      institution: item.issuer,
      eventName: item.eventName,
      achievement: item.achievement,
      issueDate: item.issueDate,
      category: item.category,
      summary: item.explanation,
      originalUrl: item.originalDownloadPath,
      downloadName: item.originalFileName,
      verifyUrl: item.verificationUrl,
    }))
  }, [category])

  const filterBar = (
    <div
      role="tablist"
      aria-label="Filter certificates and achievements"
      className="inline-flex flex-wrap items-center justify-center gap-2"
    >
      {CERTIFICATE_CATEGORIES.map((cat) => {
        const active = category === cat
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setCategory(cat)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 font-ea-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors ${
              active
                ? 'border-[#0A0A0B] bg-[#0A0A0B] text-[#F3F3F1] shadow-xs'
                : 'border-[#141416]/18 bg-[#F3F3F1] text-[#141416] hover:border-[#141416] hover:bg-white'
            }`}
          >
            <span>{cat}</span>
            <span className="opacity-65">({CATEGORY_COUNTS[cat]})</span>
          </button>
        )
      })}
    </div>
  )

  return (
    <PictureRailGallery
      id="certificates"
      tabIndex={-1}
      items={railItems}
      requestedOpen={openRequest}
      eyebrow="06 / CERTIFICATES & ACHIEVEMENTS"
      heading="A Journey of Recognition"
      subtitle="A collection of achievements, certifications and milestones that reflect my continuous learning and practical experience."
      filterSlot={filterBar}
      caption="Brush along the picture rail to spotlight a certificate, drag to adjust, or click to lift and flip."
      autoplay={false}
      labels={{
        front: 'Front',
        back: 'Back',
        close: 'Close',
        open: 'Lift to view',
      }}
      className="scroll-mt-16 border-t border-[#141416]/12 bg-[#E9E8E4]"
    />
  )
}
