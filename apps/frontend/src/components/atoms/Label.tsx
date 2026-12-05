import type { ComponentProps } from 'react'

export function Label(props: ComponentProps<'label'>) {
  return <label className="text-[13px] leading-4 font-medium text-foreground" {...props} />
}
