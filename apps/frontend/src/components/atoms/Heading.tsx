import type { ComponentProps } from 'react'

export function Heading(props: ComponentProps<'h1'>) {
  return <h1 className="font-heading text-[31px] leading-tight font-bold" {...props} />
}
