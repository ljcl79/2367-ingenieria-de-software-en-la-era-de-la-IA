import type { ReactNode } from 'react'

type AuthLayoutProps = {
  bannerSrc: string
  bannerAlt: string
  children: ReactNode
}

export function AuthLayout({ bannerSrc, bannerAlt, children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <div className="flex w-full max-w-lg gap-12 rounded-3xl border border-line bg-surface p-8 lg:max-w-5xl">
        <img
          src={bannerSrc}
          alt={bannerAlt}
          className="hidden w-[463px] shrink-0 self-center lg:block"
        />
        <div className="flex min-w-0 flex-1 flex-col justify-center lg:pr-4">{children}</div>
      </div>
    </main>
  )
}
