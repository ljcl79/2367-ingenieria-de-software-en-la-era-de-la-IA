import { useState, type SubmitEvent } from 'react'
import { Button } from '../atoms/Button.tsx'
import { Icon } from '../atoms/Icon.tsx'
import { FormField } from '../molecules/FormField.tsx'
import { PasswordField } from '../molecules/PasswordField.tsx'

export type RegisterValues = {
  name: string
  email: string
  password: string
}

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirmation', string>>

type RegisterFormProps = {
  onSubmit: (values: RegisterValues) => void
  submitting?: boolean
  /** Error general devuelto al enviar */
  error?: string
  /** Errores de campo devueltos al enviar */
  fieldErrors?: { email?: string }
}

export function RegisterForm({
  onSubmit,
  submitting = false,
  error,
  fieldErrors,
}: RegisterFormProps) {
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: RegisterValues = {
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      password: String(data.get('password')),
    }
    const confirmation = String(data.get('confirmation'))
    const nextErrors: Errors = {}
    if (!values.name) nextErrors.name = 'Ingresa tu nombre completo'
    if (!values.email) nextErrors.email = 'Ingresa tu correo electrónico'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      nextErrors.email = 'Ingresa un correo válido'
    if (values.password.length < 8) nextErrors.password = 'Usa al menos 8 caracteres'
    if (!confirmation) nextErrors.confirmation = 'Confirma tu contraseña'
    else if (confirmation !== values.password)
      nextErrors.confirmation = 'Las contraseñas no coinciden'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onSubmit(values)
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Nombre completo"
        name="name"
        autoComplete="name"
        placeholder="ej. Sofía Martínez"
        error={errors.name}
      />
      <FormField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="sofia@correo.com"
        error={errors.email ?? fieldErrors?.email}
      />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <PasswordField
          label="Contraseña"
          name="password"
          autoComplete="new-password"
          placeholder="Mín. 8 caracteres"
          error={errors.password}
        />
        <PasswordField
          label="Confirmar contraseña"
          name="confirmation"
          autoComplete="new-password"
          placeholder="Repite tu contraseña"
          error={errors.confirmation}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" icon={<Icon name="arrowRight" />} disabled={submitting}>
        {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
