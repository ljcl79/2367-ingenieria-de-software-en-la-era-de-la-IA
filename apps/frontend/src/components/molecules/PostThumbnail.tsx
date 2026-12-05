import { useState } from 'react'

type PostThumbnailProps = { src: string | null; title: string }

export function PostThumbnail({ src, title }: PostThumbnailProps) {
  // Se guarda la URL que falló para reintentar si cambia
  const [failedSrc, setFailedSrc] = useState<string>()

  if (!src || src === failedSrc) {
    return (
      <div
        role="img"
        aria-label={`${title}: sin vista previa`}
        className="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-surface text-xs text-muted"
      >
        <img src="/logo.svg" alt="" width="28" height="28" className="opacity-60" />
        Sin vista previa
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`Vista previa de ${title}`}
      width="400"
      height="223"
      loading="lazy"
      className="h-44 w-full rounded-lg object-cover"
      onError={() => setFailedSrc(src)}
    />
  )
}
