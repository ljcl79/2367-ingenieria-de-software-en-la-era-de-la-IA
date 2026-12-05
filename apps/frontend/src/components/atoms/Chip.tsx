import type { ComponentProps } from 'react'
import { MaskIcon } from './MaskIcon.tsx'

type ChipProps = ComponentProps<'button'> & { selected: boolean }

export function Chip({ selected, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`flex min-h-6.5 cursor-pointer items-center gap-1 rounded px-2 py-1 text-[13px] leading-4.5 font-medium hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selected ? 'bg-line text-foreground' : 'bg-foreground text-background'}`}
      {...props}
    >
      {children}
      {selected && <MaskIcon src="/icons/close.svg" size={14} />}
    </button>
  )
}
