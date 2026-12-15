import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { BookingForm } from "@/components/booking-form"
import { SiteHeader } from "@/components/site-header"
import { seatsLeft, toTime, trainRoute, type Train } from "@/lib/train"

export const metadata: Metadata = {
  title: "Book your seat | Railway Express",
  description:
    "Review the selected train and continue to passenger details and payment.",
}

type LoadResult = {
  train: Train | null
  error: string | null
}

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

async function loadTrain(trainId: string): Promise<LoadResult> {
  if (!trainId) return { train: null, error: null }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")
  if (!apiBaseUrl) {
    return {
      train: null,
      error: "NEXT_PUBLIC_API_URL is missing. Add it to web/apps/web/.env.local.",
    }
  }

  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/trains`, {
      cache: "no-store",
    })
    if (!response.ok) {
      return {
        train: null,
        error: "Could not load trains from the API. Check that it is running.",
      }
    }

    const payload = (await response.json().catch(() => null)) as {
      data?: Train[]
    } | null
    const trains = Array.isArray(payload?.data) ? payload.data : []

    return {
      train: trains.find((item) => String(item._id) === trainId) ?? null,
      error: null,
    }
  } catch {
    return {
      train: null,
      error: "Could not reach the API. Check that it is running.",
    }
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-sm text-steel">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const trainId = firstValue(params.train)

  const returnParams = new URLSearchParams()
  const from = firstValue(params.from)
  const to = firstValue(params.to)
  const date = firstValue(params.date)
  if (from) returnParams.set("from", from)
  if (to) returnParams.set("to", to)
  if (date) returnParams.set("date", date)
  const returnQuery = returnParams.toString()
  const searchHref = returnQuery ? `/search?${returnQuery}` : "/search"

  const { train, error } = await loadTrain(trainId)
  const remaining = train ? seatsLeft(train) : null
  const fare = train?.fare?.amount

  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="mx-auto max-w-xl">
            <Link
              href={searchHref}
              className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-steel transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to search
            </Link>

            <div className="mt-6 rounded-[2rem] border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgba(8,27,52,0.35)] sm:p-8">
              {error ? (
                <>
                  <p className="text-sm font-medium text-azure">Booking</p>
                  <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink">
                    Train unavailable
                  </h1>
                  <p className="mt-3 text-[15px] leading-7 text-steel">{error}</p>
                </>
              ) : !train ? (
                <>
                  <p className="text-sm font-medium text-azure">Booking</p>
                  <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink">
                    {trainId ? "Train not found" : "No train selected"}
                  </h1>
                  <p className="mt-3 text-[15px] leading-7 text-steel">
                    {trainId
                      ? "This train is no longer in the list. Search again to pick another one."
                      : "Pick a train from the search results to start a booking."}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-azure">Booking</p>
                  <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink">
                    {train.name || "Untitled train"}
                  </h1>
                  <p className="mt-1 text-sm text-steel">
                    {train.trainNumber || "No train number"} · {trainRoute(train)}
                  </p>

                  <dl className="mt-6 divide-y divide-line rounded-[1.25rem] border border-line bg-mist/40 px-5">
                    <DetailRow label="Route" value={trainRoute(train)} />
                    <DetailRow
                      label="Departs"
                      value={toTime(train.departureTime)}
                    />
                    <DetailRow label="Arrives" value={toTime(train.arrivalTime)} />
                    <DetailRow
                      label="Fare"
                      value={
                        typeof fare === "number"
                          ? `${train.fare?.currency || "BDT"} ${fare}`
                          : "—"
                      }
                    />
                    <DetailRow
                      label="Seats left"
                      value={
                        remaining === null
                          ? "Seat count unavailable"
                          : `${remaining} of ${train.capacity}`
                      }
                    />
                  </dl>

                  <BookingForm />

                  <p className="mt-6 text-sm leading-6 text-steel">
                    Choosing a train does not hold a seat yet. The 10-minute
                    seat hold and payment come after review, and that flow
                    isn&apos;t built yet.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
