import { Avatar } from '../atoms/Avatar.tsx'

export function AuthorBadge({ name }: { name: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar name={name} />
      <span className="truncate text-[13px] leading-4.5 font-medium text-muted">{name}</span>
    </div>
  )
}
