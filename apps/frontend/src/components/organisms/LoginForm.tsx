import { useState, type SubmitEvent } from 'react'
import { Button } from '../atoms/Button.tsx'
import { Checkbox } from '../atoms/Checkbox.tsx'
import { Icon } from '../atoms/Icon.tsx'
import { Link } from '../atoms/Link.tsx'
import { FormField } from '../molecules/FormField.tsx'
import { PasswordField } from '../molecules/PasswordField.tsx'

export type LoginValues = {
  email: string
  password: string
  remember: boolean
}

type Errors = Partial<Record<'email' | 'password', string>>

type LoginFormProps = {
  onSubmit: (values: LoginValues) => void
  submitting?: boolean
  /** Error general devuelto al enviar */
  error?: string
}

export function LoginForm({ onSubmit, submitting = false, error }: LoginFormProps) {
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: LoginValues = {
      email: String(data.get('email')).trim(),
      password: String(data.get('password')),
      remember: data.has('remember'),
    }
    const nextErrors: Errors = {}
    if (!values.email) nextErrors.email = 'Ingresa tu correo electrónico'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      nextErrors.email = 'Ingresa un correo válido'
    if (!values.password) nextErrors.password = 'Ingresa tu contraseña'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onSubmit(values)
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="sofia@correo.com"
        error={errors.email}
      />
      <PasswordField
        label="Contraseña"
        name="password"
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Checkbox label="Recordarme" name="remember" />
        <Link to="/forgot-password">Olvidé mi contraseña</Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" icon={<Icon name="arrowRight" />} disabled={submitting}>
        {submitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </Button>
    </form>
  )
}
