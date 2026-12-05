import type { ReactNode } from 'react'

type AuthLayoutProps = {
  /** Ruta del banner sin sufijo: existen `-460.webp` y `-920.webp` */
  banner: string
  bannerAlt: string
  /** Muestra las marcas de agua decorativas del fondo */
  watermarks?: boolean
  children: ReactNode
}

export function AuthLayout({ banner, bannerAlt, watermarks, children }: AuthLayoutProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden p-4">
      {watermarks && (
        <>
          <img src="/watermark-top.svg" alt="" width={320} height={320} className="absolute -top-24 -left-16" />
          <img src="/watermark-bottom.svg" alt="" width={384} height={384} className="absolute -right-12 -bottom-24" />
        </>
      )}
      <div className="relative flex w-full max-w-lg gap-8 rounded-3xl border border-line bg-surface p-8 lg:grid lg:min-h-166.5 lg:max-w-5xl lg:grid-cols-2">
        <div className="relative hidden lg:block">
          <img
            src={`${banner}-460.webp`}
            srcSet={`${banner}-460.webp 460w, ${banner}-920.webp 920w`}
            // Oculto por debajo de lg: así el móvil descarga la variante pequeña
            sizes="(min-width: 1024px) 460px, 1px"
            fetchPriority="high"
            decoding="async"
            alt={bannerAlt}
            className="absolute inset-0 size-full rounded-2xl object-cover object-bottom"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center lg:px-4">{children}</div>
      </div>
    </main>
  )
}
