import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'w-full min-h-12 rounded-md border border-[rgb(23_20_18/0.25)] bg-[#fbf9f5] px-4 py-3 text-base text-ea-ink placeholder:text-ea-muted/70 transition-colors focus-visible:border-ea-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ea-accent aria-[invalid=true]:border-ea-accent',
        className
      )}
      {...props}
    />
  )
}
