import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg'
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.06em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ea-accent disabled:pointer-events-none disabled:opacity-50',
        variant === 'default' && 'bg-ea-ink text-ea-page hover:bg-ea-accent',
        variant === 'outline' && 'border border-[rgb(23_20_18/0.35)] text-ea-ink hover:border-ea-ink hover:bg-ea-ink hover:text-ea-page',
        variant === 'ghost' && 'text-ea-ink hover:bg-ea-paper',
        size === 'default' && 'min-h-11 px-5 text-xs',
        size === 'sm' && 'min-h-9 px-3.5 text-[11px]',
        size === 'lg' && 'min-h-12 px-6 text-xs',
        className
      )}
      {...props}
    />
  )
}
