import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'outline'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 font-ea-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors',
        variant === 'default' && 'bg-ea-paper text-ea-ink border border-[rgb(23_20_18/0.12)]',
        variant === 'accent' && 'bg-ea-accent text-ea-page',
        variant === 'outline' && 'border border-[rgb(23_20_18/0.25)] text-ea-ink bg-transparent',
        className
      )}
      {...props}
    />
  )
}
