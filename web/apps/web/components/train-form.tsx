"use client"

import { useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Ticket,
  TrainFront,
} from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"

type TrainFormValues = {
  trainNumber: string
  name: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: string
  fareAmount: string
  capacity: string
  confirmedCount: string
  active: boolean
}

const initialValues: TrainFormValues = {
  trainNumber: "",
  name: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  timezone: "Asia/Dhaka",
  fareAmount: "",
  capacity: "",
  confirmedCount: "0",
  active: true,
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || ""
}

export function TrainForm() {
  const [values, setValues] = useState<TrainFormValues>(initialValues)
  const [saved, setSaved] = useState<TrainFormValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update<K extends keyof TrainFormValues>(key: K, value: TrainFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaved(null)

    const apiBaseUrl = getApiBaseUrl()
    if (!apiBaseUrl) {
      setError("NEXT_PUBLIC_API_URL is missing. Add it to web/apps/web/.env.local.")
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/trains`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...values,
          fareAmount: Number(values.fareAmount),
          capacity: Number(values.capacity),
          confirmedCount: Number(values.confirmedCount || 0),
        }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { data?: unknown; error?: { message?: string } }
        | null

      if (!response.ok) {
        throw new Error(payload?.error?.message || "Failed to save train.")
      }

      setSaved(values)
      setValues(initialValues)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save train.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
      <Card className="overflow-hidden border-line bg-white shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <CardHeader className="border-b border-line bg-[linear-gradient(180deg,#fbfdff_0%,#f6f9fc_100%)]">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-azure/10 text-azure">
              <TrainFront className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="font-heading text-2xl tracking-[-0.02em] text-ink">
                Add train
              </CardTitle>
              <CardDescription className="mt-1 text-[15px] leading-6 text-steel">
                Create a train with route, timing, fare, and seat details. Saved by the API with the creator&apos;s account.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 sm:p-7">
          <form className="space-y-8" onSubmit={handleSubmit}>
            {error ? (
              <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>{error}</p>
              </div>
            ) : null}

            <section className="space-y-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">Basic info</p>
                <p className="mt-1 text-sm text-steel">Identity used in schedules and tickets.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="trainNumber">Train number</Label>
                  <Input
                    id="trainNumber"
                    placeholder="e.g. R-101"
                    value={values.trainNumber}
                    onChange={(e) => update("trainNumber", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainName">Train name</Label>
                  <Input
                    id="trainName"
                    placeholder="e.g. Sundarban Express"
                    value={values.name}
                    onChange={(e) => update("name", e.target.value)}
                    required
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4 border-t border-line pt-6">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-azure" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">Route</p>
                  <p className="mt-1 text-sm text-steel">Where this train starts and ends.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    placeholder="e.g. Dhaka"
                    value={values.origin}
                    onChange={(e) => update("origin", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destination</Label>
                  <Input
                    id="destination"
                    placeholder="e.g. Chattogram"
                    value={values.destination}
                    onChange={(e) => update("destination", e.target.value)}
                    required
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4 border-t border-line pt-6">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-azure" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">Schedule & time</p>
                  <p className="mt-1 text-sm text-steel">Use local departure and arrival times.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="departureTime">Departure time</Label>
                  <Input
                    id="departureTime"
                    type="datetime-local"
                    value={values.departureTime}
                    onChange={(e) => update("departureTime", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="arrivalTime">Arrival time</Label>
                  <Input
                    id="arrivalTime"
                    type="datetime-local"
                    value={values.arrivalTime}
                    onChange={(e) => update("arrivalTime", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input
                    id="timezone"
                    placeholder="Asia/Dhaka"
                    value={values.timezone}
                    onChange={(e) => update("timezone", e.target.value)}
                    required
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4 border-t border-line pt-6">
              <div className="flex items-center gap-2">
                <Ticket className="size-4 text-azure" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-steel uppercase">Fare & seats</p>
                  <p className="mt-1 text-sm text-steel">Pricing and inventory for this train.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="fareAmount">Fare (BDT)</Label>
                  <Input
                    id="fareAmount"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 650"
                    value={values.fareAmount}
                    onChange={(e) => update("fareAmount", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="e.g. 100"
                    value={values.capacity}
                    onChange={(e) => update("capacity", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmedCount">Confirmed count</Label>
                  <Input
                    id="confirmedCount"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={values.confirmedCount}
                    onChange={(e) => update("confirmedCount", e.target.value)}
                  />
                  <p className="text-xs text-steel">Seats already confirmed (usually 0 for a new train).</p>
                </div>
              </div>
            </section>

            <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-start gap-3">
                <input
                  id="active"
                  type="checkbox"
                  checked={values.active}
                  onChange={(e) => update("active", e.target.checked)}
                  className="mt-1 size-4 rounded border-line text-azure focus:ring-azure"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">Active train</span>
                  <span className="block text-sm text-steel">Inactive trains should not be used for new schedules.</span>
                </span>
              </label>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setValues(initialValues)
                    setSaved(null)
                    setError(null)
                  }}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={isSubmitting} className="min-w-32">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    "Save train"
                  )}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-line bg-white shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <CardHeader>
          <CardTitle className="text-lg text-ink">Saved summary</CardTitle>
          <CardDescription className="text-steel">
            A quick preview of the last train saved from this form.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {saved ? (
            <>
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-emerald-800">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Train saved to database.
              </div>

              <div className="rounded-xl border border-line bg-mist/30 p-4">
                <p className="text-xs font-semibold tracking-[0.14em] text-steel uppercase">Train</p>
                <p className="mt-2 text-base font-semibold text-ink">
                  {saved.name || "—"} <span className="font-medium text-steel">({saved.trainNumber || "—"})</span>
                </p>
                <p className="mt-1 text-steel">
                  {saved.origin || "—"} to {saved.destination || "—"}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Departure</dt>
                  <dd className="mt-1 font-medium text-ink">{saved.departureTime || "—"}</dd>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Arrival</dt>
                  <dd className="mt-1 font-medium text-ink">{saved.arrivalTime || "—"}</dd>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Fare</dt>
                  <dd className="mt-1 font-medium text-ink">{saved.fareAmount ? `BDT ${saved.fareAmount}` : "—"}</dd>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Seats</dt>
                  <dd className="mt-1 font-medium text-ink">
                    {saved.confirmedCount || "0"} / {saved.capacity || "—"} confirmed
                  </dd>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Timezone</dt>
                  <dd className="mt-1 font-medium text-ink">{saved.timezone || "—"}</dd>
                </div>
                <div className="rounded-lg border border-line p-3">
                  <dt className="text-steel">Status</dt>
                  <dd className="mt-1 font-medium text-ink">{saved.active ? "Active" : "Inactive"}</dd>
                </div>
              </dl>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-mist/20 px-4 py-8 text-center text-steel">
              Fill the form and save to see the train summary here.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
