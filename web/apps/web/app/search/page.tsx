import type { Metadata } from "next"

import { JourneySearch } from "@/components/journey-search"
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
        <div className="mx-auto w-full max-w-[1200px]">
          <section
            aria-label="Search train journeys"
            className="rounded-[1.9rem] bg-ink px-5 py-8 sm:px-8 sm:py-10"
          >
            <JourneySearch />
          </section>
        </div>
      </main>
    </div>
  )
}
