import type { ComponentProps } from 'react'

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={`w-full rounded-lg border border-line bg-field px-4 py-2.25 text-sm leading-5 text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent aria-invalid:border-danger ${className}`}
      {...props}
    />
  )
}
