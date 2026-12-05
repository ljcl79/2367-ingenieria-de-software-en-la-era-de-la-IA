/** Inicial del nombre; el nombre completo lo muestra quien lo use */
export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-line text-xs font-medium text-accent uppercase"
    >
      {name.charAt(0)}
    </span>
  )
}
