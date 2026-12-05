type SocialButtonProps = {
  name: string
  iconSrc: string
  onClick?: () => void
}

export function SocialButton({ name, iconSrc, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      className="flex cursor-pointer flex-col items-center gap-1 rounded-xl p-1 text-xs font-medium tracking-wide text-muted hover:text-foreground"
      onClick={onClick}
    >
      <span className="flex size-11 items-center justify-center rounded-full border border-line bg-field">
        <img src={iconSrc} alt="" width={20} height={20} />
      </span>
      {name}
    </button>
  )
}
