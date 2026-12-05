import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signIn } from '../api/auth.ts'
import { ApiError, CONNECTION_ERROR } from '../api/client.ts'
import { saveToken } from '../api/session.ts'
import { Heading } from '../components/atoms/Heading.tsx'
import { Icon } from '../components/atoms/Icon.tsx'
import { Link } from '../components/atoms/Link.tsx'
import { Text } from '../components/atoms/Text.tsx'
import { LoginForm, type LoginValues } from '../components/organisms/LoginForm.tsx'
import { SocialLogin } from '../components/organisms/SocialLogin.tsx'
import { AuthLayout } from '../components/templates/AuthLayout.tsx'

const providers = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.svg' },
  { id: 'google', name: 'Google', iconSrc: '/google.svg' },
]

export function LoginPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>()

  async function handleLogin({ email, password, remember }: LoginValues) {
    setSubmitting(true)
    setError(undefined)
    try {
      const { accessToken } = await signIn({ email, password })
      saveToken(accessToken, remember)
      navigate('/')
    } catch (cause) {
      setError(
        cause instanceof ApiError && cause.status === 401
          ? 'Correo o contraseña incorrectos'
          : CONNECTION_ERROR,
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout banner="/banner-login" bannerAlt="Code Connect" watermarks>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Heading>Iniciar sesión</Heading>
          <Text>¡Bienvenido! Inicia sesión en tu cuenta.</Text>
        </header>
        <LoginForm onSubmit={handleLogin} submitting={submitting} error={error} />
        <SocialLogin providers={providers} />
        <footer className="flex flex-col items-center gap-1">
          <Text className="text-sm">¿Aún no tienes cuenta?</Text>
          <Link to="/register" variant="accent">
            ¡Crea tu cuenta!
            <Icon name="register" />
          </Link>
        </footer>
      </div>
    </AuthLayout>
  )
}
