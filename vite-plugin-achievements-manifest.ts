import path from 'node:path'
import type { Plugin } from 'vite'
import { generateAchievementsManifest } from './scripts/generate-achievements-manifest.mjs'

const SUPPORTED_EXT_RE = /\.(jpe?g|png|webp|avif)$/i

export function achievementsManifestPlugin(): Plugin {
  let rootDir = process.cwd()
  let rebuildTimer: ReturnType<typeof setTimeout> | null = null
  let isGenerating = false

  const runGenerate = async () => {
    if (isGenerating) return
    isGenerating = true
    try {
      await generateAchievementsManifest({ projectRoot: rootDir })
    } finally {
      isGenerating = false
    }
  }

  const scheduleRebuild = (filePath: string) => {
    const normalized = path.resolve(filePath)
    const achievementsDir = path.resolve(rootDir, 'public', 'ACHIEVEMENTS')
    const metadataFile = path.resolve(rootDir, 'src', 'data', 'achievementsMetadata.json')
    const isImage =
      normalized.startsWith(achievementsDir) && SUPPORTED_EXT_RE.test(normalized)
    const isMetadata = normalized === metadataFile

    if (!isImage && !isMetadata) return

    if (rebuildTimer) clearTimeout(rebuildTimer)
    rebuildTimer = setTimeout(() => {
      void runGenerate()
    }, 120)
  }

  return {
    name: 'achievements-manifest-plugin',
    configResolved(config) {
      rootDir = config.root
    },
    async buildStart() {
      await runGenerate()
    },
    configureServer(server) {
      const achievementsDir = path.resolve(rootDir, 'public', 'ACHIEVEMENTS')
      server.watcher.add(achievementsDir)
      server.watcher.on('add', scheduleRebuild)
      server.watcher.on('change', scheduleRebuild)
      server.watcher.on('unlink', scheduleRebuild)
    },
  }
}
