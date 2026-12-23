import { useState } from 'react'
import rawManifest from '@/data/achievementsManifest.generated.json'
import type { AchievementsManifest } from '@/data/achievementsMetadata'
import CinematicOrbitHero from '@/components/ui/cinematic-orbit-hero'
import type { OrbitOriginRect } from '@/components/ui/cinematic-orbit-hero'
import {
  AchievementLightboxModal,
  ViewAllMomentsModal,
} from '@/components/portfolio/AchievementLightboxModal'

const manifest = rawManifest as AchievementsManifest

export function AchievementsSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [originRect, setOriginRect] = useState<OrbitOriginRect | null>(null)
  const [viewAllOpen, setViewAllOpen] = useState(false)

  const items = manifest.items ?? []

  return (
    <>
      <CinematicOrbitHero
        id="achievements"
        items={items}
        eyebrow="04 / ACHIEVEMENTS"
        heading="Moments of Recognition."
        subtitle="Every achievement reflects a journey of learning, teamwork, innovation and determination."
        maxDesktopCards={10}
        maxMobileCards={6}
        activeItemIndex={selectedIndex}
        onSelectItem={(_, globalIndex, rect) => {
          setOriginRect(rect ?? null)
          setSelectedIndex(globalIndex)
        }}
        onOpenAll={() => setViewAllOpen(true)}
      />

      <AchievementLightboxModal
        items={items}
        selectedIndex={selectedIndex}
        originRect={originRect}
        onClose={() => {
          setSelectedIndex(null)
          setOriginRect(null)
        }}
        onChangeIndex={(nextIndex) => {
          setOriginRect(null)
          setSelectedIndex(nextIndex)
        }}
      />

      <ViewAllMomentsModal
        items={items}
        open={viewAllOpen}
        onClose={() => setViewAllOpen(false)}
        onSelectMoment={(globalIndex) => {
          setOriginRect(null)
          setSelectedIndex(globalIndex)
        }}
      />
    </>
  )
}
