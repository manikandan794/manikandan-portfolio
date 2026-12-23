import type { CSSProperties } from 'react'
import { m, useReducedMotion } from 'motion/react'

type Props = {
  className?: string
  style?: CSSProperties
}

/**
 * Displays the exact 1:1 (1254x1254) graphite portrait PNG with natural proportions,
 * centered face, subtle GPU breathing micro-motion (disabled under reduced-motion),
 * and seamless paper edge blending.
 */
export default function ManiPortrait({ className, style }: Props) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <span
      className={className}
      style={{
        display: 'block',
        position: 'relative',
        width: '100%',
        aspectRatio: '1 / 1',
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    >
      <m.img
        src="/about-portrait.webp"
        alt="Graphite pencil portrait of Manikandan S"
        width={1254}
        height={1254}
        decoding="async"
        loading="lazy"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [1, 1.008, 1] }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          objectPosition: '50% 50%',
          transformOrigin: '50% 45%',
          maskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
        }}
      />
    </span>
  )
}
