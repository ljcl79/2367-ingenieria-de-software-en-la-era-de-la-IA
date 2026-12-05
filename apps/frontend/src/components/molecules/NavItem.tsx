import type { ReactNode } from 'react'
import { Link } from 'react-router'

type NavItemProps = {
  icon: ReactNode
  label: string
  /** Sin destino se pinta como botón */
  to?: string
  active?: boolean
  onClick?: () => void
}

export function NavItem({ icon, label, to, active = false, onClick }: NavItemProps) {
  const className = `flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg py-1 text-center text-[13px] leading-4.5 font-medium hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${active ? 'text-foreground' : 'text-muted'}`

  if (to === undefined) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {icon}
        {label}
      </button>
    )
  }

  return (
    <Link to={to} className={className} aria-current={active ? 'page' : undefined}>
      {icon}
      {label}
    </Link>
  )
}
