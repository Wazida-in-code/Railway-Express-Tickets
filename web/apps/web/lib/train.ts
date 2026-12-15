export type Train = {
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

// Seeded records mix full values like "2026-10-24T23:30" with time-only
// values like "08:15".
export function toTime(value?: string) {
  const raw = String(value ?? "").trim()
  if (!raw) return "—"
  const [, timePart] = raw.split("T")
  return timePart ? timePart.slice(0, 5) : raw
}

export function seatsLeft(train: Train) {
  if (
    typeof train.capacity !== "number" ||
    typeof train.confirmedCount !== "number"
  ) {
    return null
  }
  return Math.max(0, train.capacity - train.confirmedCount)
}

export function trainRoute(train: Train) {
  return `${train.origin || "—"} → ${train.destination || "—"}`
}
