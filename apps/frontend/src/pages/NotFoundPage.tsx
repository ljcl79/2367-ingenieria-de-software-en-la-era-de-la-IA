import { Heading } from '../components/atoms/Heading.tsx'
import { Link } from '../components/atoms/Link.tsx'
import { Text } from '../components/atoms/Text.tsx'
import { AuthLayout } from '../components/templates/AuthLayout.tsx'

export function NotFoundPage() {
  return (
    <AuthLayout bannerSrc="/banner-login.png" bannerAlt="Code Connect">
      <div className="flex flex-col items-start gap-4">
        <Heading>Página no disponible</Heading>
        <Text>Esta página no existe o todavía no está lista.</Text>
        <Link to="/login" variant="accent">
          Volver al inicio de sesión
        </Link>
      </div>
    </AuthLayout>
  )
}
