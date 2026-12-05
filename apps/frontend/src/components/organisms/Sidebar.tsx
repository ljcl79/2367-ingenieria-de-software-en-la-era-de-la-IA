import { Link } from 'react-router'
import { Icon } from '../atoms/Icon.tsx'
import { MaskIcon } from '../atoms/MaskIcon.tsx'
import { NavItem } from '../molecules/NavItem.tsx'

type SidebarProps = { signedIn: boolean; onSignOut: () => void }

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export function Sidebar({ signedIn, onSignOut }: SidebarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 lg:flex-col lg:justify-start lg:gap-8 lg:p-6">
      <Link to="/" className={`flex items-center gap-2 rounded-lg ${focus}`}>
        <img src="/logo.svg" alt="" width="28" height="28" />
        <span className="flex flex-col">
          <span className="font-mono text-xs leading-4 font-medium">code</span>
          <span className="font-heading text-[13px] leading-4.5 font-semibold">connect</span>
        </span>
      </Link>
      <Link
        to={signedIn ? '/publish' : '/login'}
        className={`rounded-lg border border-accent px-4 py-2 text-center text-[15px] leading-5 font-semibold text-accent hover:bg-field lg:w-full ${focus}`}
      >
        Publicar
      </Link>
      <nav aria-label="Principal" className="w-full">
        <ul className="flex flex-wrap justify-around gap-4 lg:flex-col lg:gap-6">
          <li>
            <NavItem to="/" active label="Feed" icon={<MaskIcon src="/icons/feed.svg" size={22} />} />
          </li>
          <li>
            <NavItem to="/profile" label="Perfil" icon={<MaskIcon src="/icons/profile.svg" size={22} />} />
          </li>
          <li>
            <NavItem to="/about" label="Sobre nosotros" icon={<MaskIcon src="/icons/about.svg" size={22} />} />
          </li>
          <li>
            {signedIn ? (
              <NavItem label="Salir" onClick={onSignOut} icon={<MaskIcon src="/icons/logout.svg" size={22} />} />
            ) : (
              <NavItem to="/login" label="Iniciar sesión" icon={<Icon name="login" />} />
            )}
          </li>
        </ul>
      </nav>
    </div>
  )
}
