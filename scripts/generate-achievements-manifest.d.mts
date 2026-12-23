export interface GenerateAchievementsOptions {
  projectRoot?: string
  sourceDir?: string
  mediaRootDir?: string
  metadataPath?: string
  outputManifestPath?: string
  publicBasePath?: string
}

export function generateAchievementsManifest(
  options?: GenerateAchievementsOptions
): Promise<{ generatedAt: string; total: number; items: unknown[] }>
