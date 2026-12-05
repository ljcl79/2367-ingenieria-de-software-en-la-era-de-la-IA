import { Heading } from '../components/atoms/Heading.tsx'
import { Icon } from '../components/atoms/Icon.tsx'
import { Link } from '../components/atoms/Link.tsx'
import { Text } from '../components/atoms/Text.tsx'
import { LoginForm, type LoginValues } from '../components/organisms/LoginForm.tsx'
import { SocialLogin } from '../components/organisms/SocialLogin.tsx'
import { AuthLayout } from '../components/templates/AuthLayout.tsx'

const providers = [
  { id: 'github', name: 'GitHub', iconSrc: '/github.png' },
  { id: 'google', name: 'Google', iconSrc: '/gmail.png' },
]

export function LoginPage() {
  function handleLogin(_values: LoginValues) {
    // TODO: conectar con la autenticación del backend cuando exista
  }

  return (
    <AuthLayout bannerSrc="/banner-login.png" bannerAlt="Code Connect">
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <Heading>Iniciar sesión</Heading>
          <Text>¡Bienvenido! Inicia sesión en tu cuenta.</Text>
        </header>
        <LoginForm onSubmit={handleLogin} />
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
