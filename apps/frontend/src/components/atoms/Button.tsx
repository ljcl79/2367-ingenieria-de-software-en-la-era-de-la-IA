import type { ComponentProps, ReactNode } from 'react'

type ButtonProps = ComponentProps<'button'> & { icon?: ReactNode }

export function Button({ icon, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3.5 text-[15px] font-semibold text-surface transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
