import { Divider } from '../atoms/Divider.tsx'
import { SocialButton } from '../molecules/SocialButton.tsx'

export type SocialProvider = { id: string; name: string; iconSrc: string }

type SocialLoginProps = {
  providers: SocialProvider[]
  label?: string
  onSelect?: (id: string) => void
}

export function SocialLogin({
  providers,
  label = 'o continúa con otras cuentas',
  onSelect,
}: SocialLoginProps) {
  return (
    <div className="flex flex-col gap-8">
      <Divider label={label} />
      <div className="flex justify-center gap-8">
        {providers.map(({ id, name, iconSrc }) => (
          <SocialButton key={id} name={name} iconSrc={iconSrc} onClick={() => onSelect?.(id)} />
        ))}
      </div>
    </div>
  )
}
