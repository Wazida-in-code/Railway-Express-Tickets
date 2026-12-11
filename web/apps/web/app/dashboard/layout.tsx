import type { ReactNode } from "react"

import { DashboardNav } from "@/components/dashboard-nav"
import { SiteHeader } from "@/components/site-header"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  // TODO(auth): Protect dashboard routes server-side (admin/passenger rules) in a later step.
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <div className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-[1.75rem] border border-line bg-white p-4 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] lg:sticky lg:top-24 lg:self-start">
            <div className="mb-4 px-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">
                Admin dashboard
              </p>
              <p className="mt-2 text-sm leading-6 text-steel">
                Manage catalog, pricing, bookings, and user roles.
              </p>
            </div>
            <DashboardNav />
          </aside>
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
