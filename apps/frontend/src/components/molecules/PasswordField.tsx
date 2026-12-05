import { useState } from 'react'
import { Icon } from '../atoms/Icon.tsx'
import { FormField, type FormFieldProps } from './FormField.tsx'

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'trailing'>

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:text-foreground"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          onClick={() => setVisible((value) => !value)}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      }
    />
  )
}
