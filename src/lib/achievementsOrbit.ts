import type { AchievementManifestItem } from '@/data/achievementsMetadata'

export interface OrbitCardGeometry {
  item: AchievementManifestItem
  globalIndex: number
  linearOffset: { x: number; y: number }
  linearRotate: number
  desktop: {
    xVw: number
    yVh: number
    rotate: number
    scale: number
    widthPx: number
    heightPx: number
  }
  mobile: {
    xVw: number
    yVh: number
    rotate: number
    scale: number
    widthPx: number
    heightPx: number
  }
  z: number
}

/**
 * Split any number of photos into balanced orbital collections capped at `maxPerOrbit`.
 * Example caps (desktop 10):
 *  - 8  -> [8]
 *  - 11 -> [6, 5]
 *  - 15 -> [8, 7]
 *  - 20 -> [10, 10]
 *  - 50 -> [10, 10, 10, 10, 10]
 */
export function splitBalancedCollections<T>(
  items: readonly T[],
  maxPerOrbit: number
): T[][] {
  if (items.length === 0) return []
  const cap = Math.max(1, maxPerOrbit)
  if (items.length <= cap) return [Array.from(items)]

  const collectionCount = Math.ceil(items.length / cap)
  const baseSize = Math.floor(items.length / collectionCount)
  const remainder = items.length % collectionCount

  const collections: T[][] = []
  let cursor = 0
  for (let i = 0; i < collectionCount; i += 1) {
    const size = baseSize + (i < remainder ? 1 : 0)
    collections.push(items.slice(cursor, cursor + size))
    cursor += size
  }
  return collections
}

/**
 * Compute natural frame pixel dimensions scaled to a consistent visual footprint
 * so ultra-tall portraits and wide panoramas sit cleanly together without distortion
 * or awkward cropping.
 */
export function computeOrbitFrameDimensions(
  aspectRatio: number,
  targetArea: number,
  maxWidth: number,
  maxHeight: number,
  minWidth = 78,
  minHeight = 68
): { widthPx: number; heightPx: number } {
  const safeAspect = Math.min(Math.max(aspectRatio || 1.33, 0.4), 2.5)
  let width = Math.sqrt(targetArea * safeAspect)
  let height = width / safeAspect

  if (width > maxWidth) {
    const ratio = maxWidth / width
    width *= ratio
    height *= ratio
  }
  if (height > maxHeight) {
    const ratio = maxHeight / height
    width *= ratio
    height *= ratio
  }
  if (width < minWidth) {
    const ratio = minWidth / width
    width *= ratio
    height = Math.min(maxHeight, height * ratio)
  }
  if (height < minHeight) {
    const ratio = minHeight / height
    height *= ratio
    width = Math.min(maxWidth, width * ratio)
  }

  return {
    widthPx: Math.round(width),
    heightPx: Math.round(height),
  }
}

/**
 * Compute trig-based elliptical 3D orbit coordinates for a collection of up to 10 (desktop)
 * or 6 (mobile) items, anchored cleanly below the top editorial heading zone.
 */
export function generateOrbitCollectionGeometry(
  collectionItems: readonly AchievementManifestItem[],
  globalIndexOffset: number,
  viewportScale = 1
): OrbitCardGeometry[] {
  const total = collectionItems.length
  if (total === 0) return []

  const radiusXDesktop = total === 1 ? 0 : total <= 4 ? 26 : total <= 7 ? 33 : 37
  const radiusYDesktop = total === 1 ? 0 : 20.5
  const centerYDesktopVh = total === 1 ? 10 : 12

  const radiusXMobile = total === 1 ? 0 : total <= 3 ? 25 : viewportScale <= 0.75 ? 26.5 : 29
  const radiusYMobile = total === 1 ? 0 : 18.5
  const centerYMobileVh = 13.5

  const densityShrink = total > 8 ? 0.9 : 1
  const desktopArea = 22800 * densityShrink * Math.min(Math.max(viewportScale, 0.72), 1.12)
  const mobileScale = viewportScale <= 0.75 ? 0.86 : 1
  const mobileArea = 12200 * mobileScale

  return collectionItems.map((item, i) => {
    const angle = total === 1 ? Math.PI / 2 : (i * Math.PI * 2) / total
    const cos = Math.cos(angle - Math.PI / 2)
    const sin = Math.sin(angle - Math.PI / 2)

    const depthScale = total === 1 ? 0.8 : sin // [-1, 1]
    const targetScaleDesktop = total === 1 ? 1.05 : 0.82 + depthScale * 0.22 // [0.60 .. 1.04]
    const targetScaleMobile = total === 1 ? 1.02 : 0.8 + depthScale * 0.18 // [0.62 .. 0.98]

    const zIndex = total === 1 ? 150 : Math.round((depthScale + 1) * 100)
    const rotate = total === 1 ? 0 : cos * 11

    const desktopSize = computeOrbitFrameDimensions(
      item.aspectRatio,
      desktopArea,
      Math.round(226 * Math.min(Math.max(viewportScale, 0.75), 1.1)),
      Math.round(196 * Math.min(Math.max(viewportScale, 0.75), 1.1)),
      88,
      78
    )
    const mobileSize = computeOrbitFrameDimensions(
      item.aspectRatio,
      mobileArea,
      152,
      148,
      72,
      64
    )

    return {
      item,
      globalIndex: globalIndexOffset + i,
      linearOffset: {
        x: total === 1 ? 0 : (i - (total - 1) / 2) * 2.2,
        y: total === 1 ? 8 : 8 + (i - (total - 1) / 2) * 1.4,
      },
      linearRotate: total === 1 ? 0 : (i - (total - 1) / 2) * 2.6,
      desktop: {
        xVw: cos * radiusXDesktop,
        yVh: sin * radiusYDesktop + centerYDesktopVh,
        rotate,
        scale: targetScaleDesktop,
        widthPx: desktopSize.widthPx,
        heightPx: desktopSize.heightPx,
      },
      mobile: {
        xVw: cos * radiusXMobile,
        yVh: sin * radiusYMobile + centerYMobileVh,
        rotate: rotate * 0.75,
        scale: targetScaleMobile,
        widthPx: mobileSize.widthPx,
        heightPx: mobileSize.heightPx,
      },
      z: zIndex,
    }
  })
}
