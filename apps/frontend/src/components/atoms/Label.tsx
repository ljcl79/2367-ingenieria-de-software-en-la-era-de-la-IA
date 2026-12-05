import type { ComponentProps } from 'react'

export function Label(props: ComponentProps<'label'>) {
  return <label className="text-xs leading-4 font-medium text-foreground" {...props} />
}
