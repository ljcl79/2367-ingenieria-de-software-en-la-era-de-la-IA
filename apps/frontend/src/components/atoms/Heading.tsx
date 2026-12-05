import type { ComponentProps } from 'react'

const styles = {
  1: 'font-heading text-3xl leading-10 font-bold',
  2: 'text-lg leading-6.5 font-medium',
  3: 'text-sm leading-5 font-semibold',
}

type HeadingProps = ComponentProps<'h1'> & { level?: keyof typeof styles }

export function Heading({ level = 1, className = '', ...props }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={`${styles[level]} ${className}`} {...props} />
}
