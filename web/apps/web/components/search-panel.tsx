"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Check, Loader2, RefreshCw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { JourneySearch, type SearchValues } from "@/components/journey-search"

type Train = {
  _id?: string
  trainNumber?: string
  name?: string
  origin?: string
  destination?: string
  departureTime?: string
  arrivalTime?: string
  fare?: { amount?: number; currency?: string }
  capacity?: number
  confirmedCount?: number
  active?: boolean
}

type TrainListPayload = {
  data?: Train[]
  items?: Train[]
  error?: { message?: string }
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || ""
}

function distinctStations(trains: Train[], key: "origin" | "destination") {
  const names = new Set<string>()
  for (const train of trains) {
    const value = train[key]?.trim()
    if (value) names.add(value)
  }
  return [...names].sort((a, b) => a.localeCompare(b))
}

function summarizeStations(label: string, typed: string, stations: string[]) {
  if (!typed.trim() || stations.length === 0) return ""

  const shown = stations.slice(0, 6)
  const extra = stations.length - shown.length
  const list = extra > 0 ? `${shown.join(", ")} +${extra} more` : shown.join(", ")
  const noun = stations.length === 1 ? "station" : "stations"

  return `${label} "${typed.trim()}" matches ${stations.length} ${noun}: ${list}`
}

// Seeded records mix "2026-10-24T23:30" with time-only values like "08:15".
function toTime(value?: string) {
  const raw = String(value ?? "").trim()
  if (!raw) return "—"
  const [, timePart] = raw.split("T")
  return timePart ? timePart.slice(0, 5) : raw
}

function seatsLeft(train: Train) {
  if (typeof train.capacity !== "number" || typeof train.confirmedCount !== "number") {
    return null
  }
  return Math.max(0, train.capacity - train.confirmedCount)
}

function trainRoute(train: Train) {
  return `${train.origin || "—"} → ${train.destination || "—"}`
}

type TrainResultCardProps = {
  train: Train
  selected: boolean
  onSelect: () => void
}

function TrainResultCard({ train, selected, onSelect }: TrainResultCardProps) {
  const remaining = seatsLeft(train)
  const soldOut = remaining !== null && remaining <= 0
  const inactive = train.active === false
  const selectable = !soldOut && !inactive
  const fare = train.fare?.amount

  return (
    <button
      type="button"
      disabled={!selectable}
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "w-full rounded-[1.15rem] bg-white px-5 py-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-ink",
        selected
          ? "ring-2 ring-azure"
          : "ring-1 ring-line hover:bg-mist/60",
        !selectable && "cursor-default hover:bg-white",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-base font-semibold tracking-[-0.01em] text-ink">
              {train.name || "Untitled train"}
            </span>
            {soldOut ? (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                Sold out
              </span>
            ) : null}
            {inactive ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                Inactive
              </span>
            ) : null}
            {selected ? (
              <>
                <Check className="size-4 text-azure" aria-hidden="true" />
                <span className="sr-only">Selected</span>
              </>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-steel">{trainRoute(train)}</p>
          <p className="mt-0.5 text-xs text-steel">
            {train.trainNumber || "No train number"}
          </p>
        </div>

        <div className="flex gap-8">
          <div>
            <p className="text-xs text-steel">Departs</p>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {toTime(train.departureTime)}
            </p>
          </div>
          <div>
            <p className="text-xs text-steel">Arrives</p>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {toTime(train.arrivalTime)}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <p className="text-xs text-steel">Fare</p>
          <p className="mt-0.5 font-heading text-lg font-semibold text-ink">
            {typeof fare === "number"
              ? `${train.fare?.currency || "BDT"} ${fare}`
              : "—"}
          </p>
          <p className="mt-0.5 text-xs text-steel">
            {remaining === null
              ? "Seat count unavailable"
              : `${remaining} of ${train.capacity} seats left`}
          </p>
        </div>
      </div>
    </button>
  )
}

type SearchPanelProps = {
  initialFrom?: string
  initialTo?: string
  initialDate?: string
}

export function SearchPanel({
  initialFrom = "",
  initialTo = "",
  initialDate = "",
}: SearchPanelProps) {
  const [filters, setFilters] = useState<SearchValues>({
    from: initialFrom,
    to: initialTo,
    date: initialDate,
  })
  const [trains, setTrains] = useState<Train[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null)
  const [showBookingNotice, setShowBookingNotice] = useState(false)

  async function loadTrains(values: SearchValues) {
    // A new search always starts with no train picked.
    setSelectedTrain(null)
    setShowBookingNotice(false)

    const apiBaseUrl = getApiBaseUrl()
    if (!apiBaseUrl) {
      setError("NEXT_PUBLIC_API_URL is missing. Add it to web/apps/web/.env.local.")
      setHasLoaded(true)
      return
    }

    const params = new URLSearchParams()
    if (values.from.trim()) params.set("origin", values.from.trim())
    if (values.to.trim()) params.set("destination", values.to.trim())
    if (values.date.trim()) params.set("date", values.date.trim())
    const query = params.toString()

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/v1/trains${query ? `?${query}` : ""}`,
        {
          credentials: "include",
          cache: "no-store",
        },
      )
      const payload = (await response.json().catch(() => null)) as TrainListPayload | null

      if (!response.ok) {
        throw new Error(payload?.error?.message || "Failed to load trains.")
      }

      const items = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.items)
          ? payload.items
          : []

      setTrains(items)
      setHasLoaded(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trains.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadTrains(filters)
    // Load once when the search page opens; later loads come from the search button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const route =
    filters.from || filters.to
      ? `${filters.from || "Any origin"} → ${filters.to || "Any destination"}`
      : ""
  // The journey date is never spelled out in the result box.
  const dateOnly = !route && Boolean(filters.date)

  const stationNotes = [
    summarizeStations(
      "Origin",
      filters.from,
      filters.from ? distinctStations(trains, "origin") : [],
    ),
    summarizeStations(
      "Destination",
      filters.to,
      filters.to ? distinctStations(trains, "destination") : [],
    ),
  ].filter(Boolean)

  return (
    <section
      aria-label="Search train journeys"
      className="rounded-[1.9rem] bg-ink px-5 py-8 sm:px-8 sm:py-10"
    >
      <JourneySearch
        initialFrom={initialFrom}
        initialTo={initialTo}
        initialDate={initialDate}
        onSearch={(values) => {
          setFilters(values)
          void loadTrains(values)
        }}
      />

      <div className="mt-6" aria-live="polite">
        {error ? (
          <div className="flex flex-wrap items-center gap-3 rounded-[1.15rem] border border-red-200 bg-white px-5 py-4">
            <AlertCircle className="size-4 shrink-0 text-red-700" aria-hidden="true" />
            <p className="min-w-0 flex-1 text-sm text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => void loadTrains(filters)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex items-center gap-3 rounded-[1.15rem] bg-white px-5 py-4 shadow-[0_18px_40px_-24px_rgba(2,10,25,0.75)] ring-1 ring-white/50">
            <Loader2 className="size-4 animate-spin text-steel" aria-hidden="true" />
            <span className="text-sm text-steel">Loading trains...</span>
          </div>
        ) : hasLoaded ? (
          <div className="rounded-[1.15rem] bg-white px-5 py-4 shadow-[0_18px_40px_-24px_rgba(2,10,25,0.75)] ring-1 ring-white/50">
            <p className="text-xs font-medium text-steel">Search results</p>
            {trains.length === 0 ? (
              <>
                <p className="mt-1 font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
                  No trains found
                </p>
                <p className="mt-1 text-sm text-steel">
                  {route
                    ? `No trains match ${route}.`
                    : dateOnly
                      ? "No trains match your journey date."
                      : "No train records are available yet."}
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
                  {trains.length} {trains.length === 1 ? "train" : "trains"}
                </p>
                <p className="mt-1 text-sm text-steel">
                  {route
                    ? `Matching ${route}.`
                    : dateOnly
                      ? "Matching your journey date."
                      : "Total trains loaded. Search filters are not applied yet."}
                </p>
              </>
            )}

            {stationNotes.length > 0 ? (
              <ul className="mt-2 space-y-0.5">
                {stationNotes.map((note) => (
                  <li key={note} className="text-xs text-steel">
                    {note}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isLoading && !error && hasLoaded && trains.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {trains.map((train, index) => (
            <li key={train._id ?? `${train.trainNumber ?? "train"}-${index}`}>
              <TrainResultCard
                train={train}
                selected={selectedTrain === train}
                onSelect={() => {
                  const next = selectedTrain === train ? null : train
                  setSelectedTrain(next)
                  if (!next) setShowBookingNotice(false)
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {selectedTrain ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.15rem] bg-white px-5 py-4 ring-1 ring-white/50">
          <div className="min-w-0">
            <p className="text-xs font-medium text-steel">Selected train</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink">
              {selectedTrain.name || "Untitled train"} · {trainRoute(selectedTrain)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBookingNotice(true)}
            className="inline-flex h-10 items-center justify-center rounded-[1.15rem] bg-azure px-5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,99,235,0.9)] transition-colors hover:bg-azure-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Continue to booking
          </button>
        </div>
      ) : null}

      {showBookingNotice ? (
        <p className="mt-3 text-sm text-white/70" role="status">
          Booking isn't available yet — sign-in, seat hold and payment come next.
        </p>
      ) : null}
    </section>
  )
}
