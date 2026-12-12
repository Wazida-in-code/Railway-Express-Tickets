import type { ReactNode } from "react"

import { DashboardGuard } from "@/components/dashboard-guard"
import { DashboardNav } from "@/components/dashboard-nav"
import { SiteHeader } from "@/components/site-header"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  // Client-side role guard for UX; API endpoints must also enforce roles server-side.
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <div className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-[1.75rem] border border-line bg-white p-4 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] lg:sticky lg:top-24 lg:self-start">
            <div className="mb-4 px-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">
                Dashboard
              </p>
              <p className="mt-2 text-sm leading-6 text-steel">
                Links and actions are limited by your role.
              </p>
            </div>
            <DashboardNav />
          </aside>
          <main className="min-w-0">
            <DashboardGuard>{children}</DashboardGuard>
          </main>
        </div>
      </div>
    </div>
  )
}
