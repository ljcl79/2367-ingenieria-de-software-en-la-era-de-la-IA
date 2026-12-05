import { useState } from 'react'
import { useNavigate } from 'react-router'
import { register, signIn } from '../api/auth.ts'
import { ApiError, CONNECTION_ERROR } from '../api/client.ts'
import { saveToken } from '../api/session.ts'
import { Heading } from '../components/atoms/Heading.tsx'
import { Icon } from '../components/atoms/Icon.tsx'
import { Link } from '../components/atoms/Link.tsx'
import { Text } from '../components/atoms/Text.tsx'
import { RegisterForm, type RegisterValues } from '../components/organisms/RegisterForm.tsx'
import { SocialLogin } from '../components/organisms/SocialLogin.tsx'
import { AuthLayout } from '../components/templates/AuthLayout.tsx'

const providers = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.svg' },
  { id: 'google', name: 'Google', iconSrc: '/google.svg' },
]

export function RegisterPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()
  const [emailError, setEmailError] = useState<string>()
  const [success, setSuccess] = useState('')

  async function handleRegister(values: RegisterValues) {
    setSubmitting(true)
    setError(undefined)
    setEmailError(undefined)
    setSuccess('')
    try {
      await register(values)
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : undefined
      if (status === 409) setEmailError('Este correo ya está registrado')
      else if (status === 400) setError('Revisa los datos ingresados')
      else setError(CONNECTION_ERROR)
      setSubmitting(false)
      return
    }
    try {
      const { accessToken } = await signIn({ email: values.email, password: values.password })
      saveToken(accessToken, false)
      navigate('/')
      return
    } catch {
      // La cuenta ya existe: reintentar el registro daría 409
      setSuccess('Cuenta creada. Inicia sesión para continuar')
    }
    setSubmitting(false)
  }

  return (
    <AuthLayout banner="/banner-register" bannerAlt="Code Connect" watermarks>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Heading>Crear cuenta</Heading>
          <Text>¡Únete a CodeConnect! Completa tus datos.</Text>
        </header>
        <RegisterForm
          onSubmit={handleRegister}
          submitting={submitting}
          error={error}
          fieldErrors={{ email: emailError }}
        />
        {/* La región existe desde el inicio para que se anuncie su contenido (4.1.3) */}
        <p role="status" className="text-sm text-accent empty:sr-only">
          {success}
        </p>
        <SocialLogin providers={providers} label="o regístrate con otras cuentas" />
        <footer className="flex flex-col items-center gap-1">
          <Text className="text-sm">¿Ya tienes cuenta?</Text>
          <Link to="/login" variant="accent">
            ¡Inicia sesión!
            <Icon name="login" />
          </Link>
        </footer>
      </div>
    </AuthLayout>
  )
}
