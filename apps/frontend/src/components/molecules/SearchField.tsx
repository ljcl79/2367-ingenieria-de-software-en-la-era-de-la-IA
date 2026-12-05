import { useId, type ComponentProps } from 'react'
import { Input } from '../atoms/Input.tsx'
import { Label } from '../atoms/Label.tsx'
import { MaskIcon } from '../atoms/MaskIcon.tsx'

export function SearchField({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  const id = useId()

  return (
    <div role="search" className="relative text-muted">
      <div className="sr-only">
        <Label htmlFor={id}>{label}</Label>
      </div>
      <span className="pointer-events-none absolute top-1/2 left-4 flex -translate-y-1/2">
        <MaskIcon src="/icons/search.svg" size={18} />
      </span>
      <Input
        id={id}
        type="search"
        placeholder={label}
        className="bg-surface! pl-11! placeholder:text-muted"
        {...props}
      />
    </div>
  )
}
