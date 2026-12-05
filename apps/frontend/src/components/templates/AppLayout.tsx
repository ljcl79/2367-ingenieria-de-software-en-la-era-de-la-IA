import type { ReactNode } from 'react'

type AppLayoutProps = { sidebar: ReactNode; children: ReactNode }

export function AppLayout({ sidebar, children }: AppLayoutProps) {
  return (
    <div className="mx-auto grid min-h-svh w-full max-w-6xl grid-cols-1 content-start gap-6 px-4 py-6 lg:grid-cols-12 lg:gap-8 lg:px-6 lg:py-8">
      <header className="lg:col-span-2 lg:self-start">{sidebar}</header>
      <main className="flex min-w-0 flex-col gap-6 lg:col-span-10">{children}</main>
    </div>
  )
}
