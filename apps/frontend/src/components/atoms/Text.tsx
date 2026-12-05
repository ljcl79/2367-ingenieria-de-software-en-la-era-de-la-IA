import type { ComponentProps } from 'react'

export function Text({ className = '', ...props }: ComponentProps<'p'>) {
  return <p className={`text-muted ${className}`} {...props} />
}
