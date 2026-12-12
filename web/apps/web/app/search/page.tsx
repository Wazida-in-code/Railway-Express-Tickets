import type { Metadata } from "next"

import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Search trains | Railway Express",
  description:
    "Search train journeys in detail by route, date and travel preferences.",
}

export default function SearchPage() {
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]" />
      </main>
    </div>
  )
}
