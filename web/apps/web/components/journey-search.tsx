"use client"

import { useId, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeftRight,
  CalendarDays,
  ChevronDown,
  MapPin,
  Search,
} from "lucide-react"

const stations = [
  "Dhaka (Kamalapur)",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Rangpur",
  "Mymensingh",
  "Cox's Bazar",
  "Jashore",
  "Bogura",
  "Cumilla",
  "Jamalpur",
]

const popularRoutes = [
  { label: "Dhaka → Chattogram", from: "Dhaka (Kamalapur)", to: "Chattogram" },
  { label: "Dhaka → Sylhet", from: "Dhaka (Kamalapur)", to: "Sylhet" },
  { label: "Khulna → Dhaka", from: "Khulna", to: "Dhaka (Kamalapur)" },
]

const dhakaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

function toInputDate(date: Date) {
  return dhakaDate.format(date)
}

const today = new Date()
const lastJourneyDate = new Date(today)
lastJourneyDate.setDate(lastJourneyDate.getDate() + 30)

const MIN_DATE = toInputDate(today)
const MAX_DATE = toInputDate(lastJourneyDate)

type StationFieldProps = {
  id: string
  name: string
  label: string
  value: string
  onChange: (value: string) => void
}

function StationField({
  id,
  name,
  label,
  value,
  onChange,
}: StationFieldProps) {
  return (
    <div className="rounded-[1.15rem] px-4 py-3 transition-colors hover:bg-mist/70 focus-within:bg-mist/70 focus-within:ring-2 focus-within:ring-azure">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-xs font-medium text-steel"
      >
        <MapPin className="size-3.5" aria-hidden="true" />
        {label}
      </label>
      <div className="relative mt-1">
        <select
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          className="w-full appearance-none bg-transparent pr-6 text-[15px] font-medium text-ink outline-none"
        >
          <option value="" disabled>
            Select a station
          </option>
          {stations.map((station) => (
            <option key={station} value={station}>
              {station}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-steel"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

type JourneySearchProps = {
  initialFrom?: string
  initialTo?: string
  initialDate?: string
  onSearch?: () => void
}

export function JourneySearch({
  initialFrom = "",
  initialTo = "",
  initialDate = "",
  onSearch,
}: JourneySearchProps) {
  const router = useRouter()
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [date, setDate] = useState(initialDate)

  const fromId = useId()
  const toId = useId()
  const dateId = useId()

  function swapStations() {
    setFrom(to)
    setTo(from)
  }

  function applyPopularRoute(nextFrom: string, nextTo: string) {
    setFrom(nextFrom)
    setTo(nextTo)
  }

  return (
    <div>
      <form
        id="search"
        aria-label="Search train journeys"
        onSubmit={(event) => {
          // Detailed search results arrive with the search results page.
          event.preventDefault()

          if (onSearch) {
            onSearch()
            return
          }

          const params = new URLSearchParams()
          if (from) params.set("from", from)
          if (to) params.set("to", to)
          if (date) params.set("date", date)
          const query = params.toString()
          router.push(query ? `/search?${query}` : "/search")
        }}
        className="scroll-mt-28 rounded-[1.9rem] bg-white p-2 shadow-[0_30px_80px_-30px_rgba(2,10,25,0.75)] ring-1 ring-white/50"
      >
        <div className="flex flex-col gap-1.5 lg:flex-row lg:items-stretch">
          <div className="lg:flex-1">
            <StationField
              id={fromId}
              name="from"
              label="From station"
              value={from}
              onChange={setFrom}
            />
          </div>

          <button
            type="button"
            onClick={swapStations}
            className="mx-auto -my-1 flex size-8 items-center justify-center rounded-full border border-line bg-white text-steel shadow-sm transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 lg:my-auto lg:size-9"
          >
            <ArrowLeftRight
              className="size-3.5 rotate-90 lg:rotate-0"
              aria-hidden="true"
            />
            <span className="sr-only">Swap from and to stations</span>
          </button>

          <div className="lg:flex-1">
            <StationField
              id={toId}
              name="to"
              label="To station"
              value={to}
              onChange={setTo}
            />
          </div>

          <div
            className="my-3 hidden w-px shrink-0 bg-line lg:block"
            aria-hidden="true"
          />

          <div className="rounded-[1.15rem] px-4 py-3 transition-colors hover:bg-mist/70 focus-within:bg-mist/70 focus-within:ring-2 focus-within:ring-azure lg:w-[196px] lg:shrink-0">
            <label
              htmlFor={dateId}
              className="flex items-center gap-1.5 text-xs font-medium text-steel"
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Journey date
            </label>
            <input
              id={dateId}
              name="date"
              type="date"
              min={MIN_DATE}
              max={MAX_DATE}
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="mt-1 w-full bg-transparent text-[15px] font-medium text-ink outline-none [color-scheme:light] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60"
            />
          </div>

          <button
            type="submit"
            className="group inline-flex h-14 items-center justify-center gap-2 rounded-[1.15rem] bg-azure px-6 text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(37,99,235,0.9)] transition-colors hover:bg-azure-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 active:translate-y-px lg:h-auto"
          >
            <Search className="size-4" aria-hidden="true" />
            Search trains
          </button>
        </div>
      </form>

      <div
        id="popular-routes"
        className="mt-5 flex flex-wrap items-center gap-2.5"
      >
        <p className="mr-1 text-sm font-medium text-white/55">Popular routes</p>
        {popularRoutes.map((route) => (
          <button
            key={route.label}
            type="button"
            onClick={() => applyPopularRoute(route.from, route.to)}
            className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[13px] font-medium text-white/75 transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            {route.label}
          </button>
        ))}
      </div>
    </div>
  )
}
