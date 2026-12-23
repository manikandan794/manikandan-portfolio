import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SUPPORTED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])

/**
 * Create a clean, deterministic URL-safe slug from any filename.
 */
export function slugifyFilename(filename) {
  const base = path.basename(filename, path.extname(filename))
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'moment'
}

/**
 * Build balanced collection buckets whenever total photos exceed maxPerOrbit.
 * Examples:
 * - 8  (max 10) -> [8]
 * - 11 (max 10) -> [6, 5]
 * - 15 (max 10) -> [8, 7]
 * - 20 (max 10) -> [10, 10]
 * - 50 (max 10) -> [10, 10, 10, 10, 10]
 */
export function splitBalancedCollections(items, maxPerOrbit) {
  if (!Array.isArray(items) || items.length === 0) return []
  const cap = Math.max(1, maxPerOrbit)
  if (items.length <= cap) return [items]

  const count = Math.ceil(items.length / cap)
  const baseSize = Math.floor(items.length / count)
  const remainder = items.length % count
  const groups = []
  let offset = 0

  for (let i = 0; i < count; i += 1) {
    const size = baseSize + (i < remainder ? 1 : 0)
    groups.push(items.slice(offset, offset + size))
    offset += size
  }
  return groups
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true })
}

async function readMetadataMap(metadataPath) {
  try {
    const raw = await fs.readFile(metadataPath, 'utf8')
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath)
    return true
  } catch {
    return false
  }
}

async function pruneStaleFiles(dirPath, keepFilenames) {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    await Promise.all(
      entries
        .filter((entry) => entry.isFile() && !keepFilenames.has(entry.name))
        .map((entry) => fs.unlink(path.join(dirPath, entry.name)))
    )
  } catch {
    // Directory may not exist on first run
  }
}

/**
 * Scan achievements directory, extract natural geometry & optimize WebP outputs,
 * merge immutable manual metadata, and write the static manifest JSON.
 */
export async function generateAchievementsManifest(options = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const projectRoot = path.resolve(options.projectRoot ?? path.resolve(scriptDir, '..'))
  const sourceDir = path.resolve(
    options.sourceDir ?? path.join(projectRoot, 'public', 'ACHIEVEMENTS')
  )
  const mediaRootDir = path.resolve(
    options.mediaRootDir ?? path.join(projectRoot, 'public', 'achievements-media')
  )
  const previewDir = path.join(mediaRootDir, 'previews')
  const fullDir = path.join(mediaRootDir, 'full')
  const metadataPath = path.resolve(
    options.metadataPath ?? path.join(projectRoot, 'src', 'data', 'achievementsMetadata.json')
  )
  const outputManifestPath = path.resolve(
    options.outputManifestPath ??
      path.join(projectRoot, 'src', 'data', 'achievementsManifest.generated.json')
  )
  const publicBasePath = options.publicBasePath ?? '/achievements-media'

  await ensureDir(previewDir)
  await ensureDir(fullDir)
  await ensureDir(path.dirname(outputManifestPath))

  const manualMetadataMap = await readMetadataMap(metadataPath)
  const slugToMetadata = new Map()
  for (const [key, value] of Object.entries(manualMetadataMap)) {
    slugToMetadata.set(slugifyFilename(key), value)
  }

  let dirEntries = []
  try {
    dirEntries = await fs.readdir(sourceDir, { withFileTypes: true })
  } catch {
    dirEntries = []
  }

  const imageFiles = dirEntries
    .filter(
      (entry) =>
        entry.isFile() &&
        !entry.name.startsWith('.') &&
        SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))

  const usedIds = new Set()
  const keepPreviewFiles = new Set()
  const keepFullFiles = new Set()
  const items = []

  for (const filename of imageFiles) {
    const absPath = path.join(sourceDir, filename)
    try {
      const buffer = await fs.readFile(absPath)
      const contentHash = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 8)

      let baseSlug = slugifyFilename(filename)
      let uniqueId = baseSlug
      let suffix = 2
      while (usedIds.has(uniqueId)) {
        uniqueId = `${baseSlug}-${suffix}`
        suffix += 1
      }
      usedIds.add(uniqueId)

      // Rotate applies EXIF orientation and strips GPS/EXIF metadata completely
      const oriented = sharp(buffer, { failOn: 'none' }).rotate()
      const orientedMeta = await oriented.metadata()
      const width = orientedMeta.width ?? 1280
      const height = orientedMeta.height ?? 960
      const aspectRatio = Number((width / Math.max(1, height)).toFixed(4))
      const orientation =
        aspectRatio > 1.12 ? 'landscape' : aspectRatio < 0.88 ? 'portrait' : 'square'

      const outFilename = `${uniqueId}-${contentHash}.webp`
      const previewOutPath = path.join(previewDir, outFilename)
      const fullOutPath = path.join(fullDir, outFilename)

      keepPreviewFiles.add(outFilename)
      keepFullFiles.add(outFilename)

      if (!(await fileExists(previewOutPath))) {
        await sharp(buffer, { failOn: 'none' })
          .rotate()
          .resize({
            width: 960,
            height: 960,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .modulate({ brightness: 1.01, saturation: 1.03 })
          .webp({ quality: 84, effort: 4 })
          .toFile(previewOutPath)
      }

      if (!(await fileExists(fullOutPath))) {
        await sharp(buffer, { failOn: 'none' })
          .rotate()
          .resize({
            width: 1920,
            height: 1920,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: 90, effort: 4 })
          .toFile(fullOutPath)
      }

      const manual =
        manualMetadataMap[filename] ?? slugToMetadata.get(baseSlug) ?? null

      const hasVerifiedMetadata = Boolean(
        manual &&
          (manual.title ||
            manual.eventName ||
            manual.institution ||
            manual.achievement ||
            manual.description ||
            manual.projectName ||
            manual.eventDate)
      )

      const cleanTitle = manual?.title?.trim()
      const alt = cleanTitle
        ? cleanTitle
        : `Captured campus & competition moment (${filename})`

      const previewPublicUrl = encodeURI(`${publicBasePath}/previews/${outFilename}`)
      const fullPublicUrl = encodeURI(`${publicBasePath}/full/${outFilename}`)

      items.push({
        id: uniqueId,
        filename,
        alt,
        width,
        height,
        originalWidth: width,
        originalHeight: height,
        aspectRatio,
        orientation,
        publicUrl: fullPublicUrl,
        previewSrc: previewPublicUrl,
        fullSrc: fullPublicUrl,
        hasVerifiedMetadata,
        ...(manual ?? {}),
      })
    } catch (error) {
      console.warn(
        `[achievements-manifest] Skipped invalid image "${filename}":`,
        error instanceof Error ? error.message : String(error)
      )
    }
  }

  // Deterministic ordering: curated displayOrder first, then filename numeric sort
  items.sort((a, b) => {
    const orderA =
      typeof a.displayOrder === 'number' ? a.displayOrder : Number.MAX_SAFE_INTEGER
    const orderB =
      typeof b.displayOrder === 'number' ? b.displayOrder : Number.MAX_SAFE_INTEGER
    if (orderA !== orderB) return orderA - orderB
    return a.filename.localeCompare(b.filename, undefined, {
      numeric: true,
      sensitivity: 'base',
    })
  })

  // Guarantee sequential displayOrder on every generated manifest item
  items.forEach((item, index) => {
    if (typeof item.displayOrder !== 'number') {
      item.displayOrder = index + 1
    }
  })

  await pruneStaleFiles(previewDir, keepPreviewFiles)
  await pruneStaleFiles(fullDir, keepFullFiles)

  const manifest = {
    generatedAt: new Date().toISOString(),
    total: items.length,
    items,
  }

  const nextJson = `${JSON.stringify(manifest, null, 2)}\n`
  let prevComparable = ''
  let nextComparable = JSON.stringify(items)
  try {
    const existingRaw = await fs.readFile(outputManifestPath, 'utf8')
    const existingParsed = JSON.parse(existingRaw)
    prevComparable = JSON.stringify(existingParsed.items ?? [])
  } catch {
    prevComparable = ''
  }

  // Avoid spurious HMR loops if item contents did not change
  if (prevComparable !== nextComparable || !(await fileExists(outputManifestPath))) {
    await fs.writeFile(outputManifestPath, nextJson, 'utf8')
  }

  return manifest
}

const isCliRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isCliRun) {
  const manifest = await generateAchievementsManifest()
  console.log(
    `[achievements-manifest] Generated ${manifest.total} achievement moment(s).`
  )
}
