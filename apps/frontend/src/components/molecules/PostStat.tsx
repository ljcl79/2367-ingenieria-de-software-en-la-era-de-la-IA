import type { ComponentProps, ReactNode } from 'react'

type PostStatProps = Omit<ComponentProps<'button'>, 'children'> & {
  icon: ReactNode
  count: number
  label: string
}

export function PostStat({ icon, count, label, className = '', ...props }: PostStatProps) {
  return (
    <button
      type="button"
      className={`flex min-w-6 cursor-pointer flex-col items-center gap-1 rounded text-xs leading-4 font-medium text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-pressed:text-accent ${className}`}
      {...props}
    >
      <span className="flex h-4 items-center">{icon}</span>
      <span>
        {count}
        {/* El nombre accesible empieza por el texto visible (2.5.3) */}
        <span className="sr-only"> {label}</span>
      </span>
    </button>
  )
}
