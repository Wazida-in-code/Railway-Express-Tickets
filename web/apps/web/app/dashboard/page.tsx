import type { Metadata } from "next"

import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Dashboard | Railway Express",
  description: "Your Railway Express dashboard.",
}

export default function DashboardPage() {
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="max-w-2xl rounded-[2rem] border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgba(8,27,52,0.35)] sm:p-8">
            <p className="text-sm font-medium text-azure">Dashboard</p>
            <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              Welcome to your dashboard
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-steel">
              This is a placeholder dashboard page. Booking history and account
              details will be added in the next steps.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
