type SocialButtonProps = {
  name: string
  iconSrc: string
  onClick?: () => void
}

export function SocialButton({ name, iconSrc, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      className="flex cursor-pointer flex-col items-center gap-1 text-xs text-muted hover:text-foreground"
      onClick={onClick}
    >
      <img src={iconSrc} alt="" width={44} height={44} />
      {name}
    </button>
  )
}
