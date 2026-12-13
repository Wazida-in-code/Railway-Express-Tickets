import type { Metadata } from "next"

import { JourneySearch } from "@/components/journey-search"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Search trains | Railway Express",
  description:
    "Search train journeys in detail by route, date and travel preferences.",
}

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const initialFrom = firstValue(params.from)
  const initialTo = firstValue(params.to)
  const initialDate = firstValue(params.date)

  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]">
          <section
            aria-label="Search train journeys"
            className="rounded-[1.9rem] bg-ink px-5 py-8 sm:px-8 sm:py-10"
          >
            <JourneySearch
              initialFrom={initialFrom}
              initialTo={initialTo}
              initialDate={initialDate}
            />
          </section>
        </div>
      </main>
    </div>
  )
}
