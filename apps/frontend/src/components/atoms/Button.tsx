import type { ComponentProps, ReactNode } from 'react'

type ButtonProps = ComponentProps<'button'> & { icon?: ReactNode }

export function Button({ icon, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-6 py-4 text-sm font-semibold text-on-accent transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
