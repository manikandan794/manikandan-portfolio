import rawMetadata from './achievementsMetadata.json'

export interface AchievementManualMetadata {
  title?: string
  category?: string
  eventName?: string
  institution?: string
  organizedBy?: string
  achievement?: string
  status?: string
  expectedStart?: string
  prizeAmount?: string
  eventDate?: string
  projectName?: string
  role?: string
  description?: string
  skills?: string[]
  relatedCertificateId?: string
  relatedEducationMilestoneId?: string
  relatedEducationCtaLabel?: string
  displayOrder?: number
}

export interface AchievementManifestItem extends AchievementManualMetadata {
  id: string
  filename: string
  alt: string
  width: number
  height: number
  originalWidth?: number
  originalHeight?: number
  aspectRatio: number
  orientation: 'portrait' | 'landscape' | 'square'
  publicUrl?: string
  previewSrc: string
  fullSrc: string
  hasVerifiedMetadata: boolean
}

export interface AchievementsManifest {
  generatedAt: string
  total: number
  items: AchievementManifestItem[]
}

/**
 * Manually curated verified metadata keyed by original filename.
 * Stored in achievementsMetadata.json so both Node manifest generation
 * and TypeScript UI modules share one immutable source of truth.
 */
export const ACHIEVEMENTS_MANUAL_METADATA =
  rawMetadata as Record<string, AchievementManualMetadata>
