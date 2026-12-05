import { useState, type SubmitEvent } from 'react'
import { Button } from '../atoms/Button.tsx'
import { Checkbox } from '../atoms/Checkbox.tsx'
import { Icon } from '../atoms/Icon.tsx'
import { Link } from '../atoms/Link.tsx'
import { FormField } from '../molecules/FormField.tsx'
import { PasswordField } from '../molecules/PasswordField.tsx'

export type LoginValues = {
  identifier: string
  password: string
  remember: boolean
}

type Errors = Partial<Record<'identifier' | 'password', string>>

export function LoginForm({ onSubmit }: { onSubmit: (values: LoginValues) => void }) {
  const [errors, setErrors] = useState<Errors>({})

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values: LoginValues = {
      identifier: String(data.get('identifier')).trim(),
      password: String(data.get('password')),
      remember: data.has('remember'),
    }
    const nextErrors: Errors = {}
    if (!values.identifier) nextErrors.identifier = 'Ingresa tu correo o usuario'
    if (!values.password) nextErrors.password = 'Ingresa tu contraseña'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onSubmit(values)
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Correo o usuario"
        name="identifier"
        autoComplete="username"
        placeholder="usuario123"
        error={errors.identifier}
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
      <Button type="submit" icon={<Icon name="arrowRight" />}>
        Iniciar sesión
      </Button>
    </form>
  )
}
