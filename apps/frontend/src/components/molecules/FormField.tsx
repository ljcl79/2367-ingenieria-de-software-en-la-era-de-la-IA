import { useId, type ComponentProps, type ReactNode } from 'react'
import { Input } from '../atoms/Input.tsx'
import { Label } from '../atoms/Label.tsx'

export type FormFieldProps = ComponentProps<'input'> & {
  label: string
  error?: string
  /** Control que se superpone al final del input */
  trailing?: ReactNode
}

export function FormField({ label, error, trailing, id, ...props }: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="relative">
        <Input
          id={inputId}
          className={trailing ? 'pr-10' : ''}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
