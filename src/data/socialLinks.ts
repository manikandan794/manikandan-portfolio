export type SocialPlatformId = 'linkedin' | 'github' | 'instagram'

export interface SocialProfile {
  id: SocialPlatformId
  label: string
  username: string
  href: string
  brandColor: string
  ariaLabel: string
}

/**
 * Single source of truth for Manikandan S's official social profiles.
 * Ordered: LinkedIn, GitHub, Instagram.
 */
export const SOCIAL_LINKS: SocialProfile[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    username: 'manikandan2006',
    href: 'https://www.linkedin.com/in/manikandan2006/',
    brandColor: '#0A66C2',
    ariaLabel: 'LinkedIn profile manikandan2006 (opens in a new tab)',
  },
  {
    id: 'github',
    label: 'GitHub',
    username: 'manikandan794',
    href: 'https://github.com/manikandan794',
    brandColor: '#181717',
    ariaLabel: 'GitHub profile manikandan794 (opens in a new tab)',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    username: '@manik_efe_',
    href: 'https://www.instagram.com/manik_efe_/',
    brandColor: '#DD2A7B',
    ariaLabel: 'Instagram profile @manik_efe_ (opens in a new tab)',
  },
]
