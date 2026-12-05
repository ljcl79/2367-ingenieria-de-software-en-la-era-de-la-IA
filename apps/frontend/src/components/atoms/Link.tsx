import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router'

const variants = {
  subtle: 'text-xs font-medium text-muted underline underline-offset-2',
  accent: 'inline-flex items-center gap-1 text-sm font-semibold text-accent',
}

type LinkProps = RouterLinkProps & { variant?: keyof typeof variants }

export function Link({ variant = 'subtle', ...props }: LinkProps) {
  return <RouterLink className={`hover:brightness-125 ${variants[variant]}`} {...props} />
}
