"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertCircle, Eye, Loader2, Pencil, Plus, RefreshCw, Ticket, Trash2, TrainFront } from "lucide-react"

import { Button, buttonVariants } from "@workspace/ui/components/button"
import { Card, CardContent } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"

type Train = {
  _id?: string
  trainNumber?: string
  name?: string
  origin?: string
  destination?: string
  departureTime?: string
  arrivalTime?: string
  timezone?: string
  fare?: { amount?: number; currency?: string }
  capacity?: number
  confirmedCount?: number
  active?: boolean
  createdByUserId?: string
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || ""
}

function formatRoute(train: Train) {
  const from = train.origin || "—"
  const to = train.destination || "—"
  return `${from} → ${to}`
}

export function TrainList() {
  const [trains, setTrains] = useState<Train[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadTrains() {
    setIsLoading(true)
    setError(null)
    const apiBaseUrl = getApiBaseUrl()
    if (!apiBaseUrl) {
      setError("NEXT_PUBLIC_API_URL is missing. Add it to web/apps/web/.env.local.")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/trains`, {
        credentials: "include",
        cache: "no-store",
      })
      const payload = (await response.json().catch(() => null)) as
        | { data?: Train[]; error?: { message?: string } }
        | null

      if (!response.ok) {
        throw new Error(payload?.error?.message || "Failed to load trains.")
      }

      setTrains(Array.isArray(payload?.data) ? payload.data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trains.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadTrains()
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-ink">All trains</h2>
          <p className="mt-1 text-sm text-steel">View train records. Update/delete actions will be connected later.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void loadTrains()} disabled={isLoading}>
            <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </Button>
          <Link href="/dashboard/trains/new" className={cn(buttonVariants())}>
            <Plus className="size-4" aria-hidden="true" />
            New train
          </Link>
        </div>
      </div>

      {error ? (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      <Card className="border-line bg-white shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center gap-3 px-6 py-14 text-sm text-steel">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading trains...
            </div>
          ) : trains.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-mist text-steel">
                <TrainFront className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-semibold text-ink">No trains yet</h3>
              <p className="mt-2 text-sm text-steel">Create the first train to see it listed here.</p>
              <Link href="/dashboard/trains/new" className={cn(buttonVariants(), "mt-5")}>
                <Plus className="size-4" aria-hidden="true" />
                Create train
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[980px] w-full text-left text-sm">
                <thead className="bg-mist/50 text-steel">
                  <tr className="border-b border-line">
                    <th className="px-5 py-3.5 font-medium">Train</th>
                    <th className="px-5 py-3.5 font-medium">Route</th>
                    <th className="px-5 py-3.5 font-medium">Departure</th>
                    <th className="px-5 py-3.5 font-medium">Fare</th>
                    <th className="px-5 py-3.5 font-medium">Seats</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {trains.map((train, index) => {
                    const key = train._id || `${train.trainNumber}-${index}`
                    const fare = train.fare?.amount
                    return (
                      <tr key={key} className="align-middle hover:bg-mist/20">
                        <td className="px-5 py-4">
                          <div className="font-medium text-ink">{train.name || "Untitled train"}</div>
                          <div className="mt-0.5 text-xs text-steel">{train.trainNumber || "No number"}</div>
                        </td>
                        <td className="px-5 py-4 text-steel">{formatRoute(train)}</td>
                        <td className="px-5 py-4 text-steel">
                          <div>{train.departureTime || "—"}</div>
                          <div className="mt-0.5 text-xs">{train.timezone || "Asia/Dhaka"}</div>
                        </td>
                        <td className="px-5 py-4 text-steel">
                          {typeof fare === "number" ? `${train.fare?.currency || "BDT"} ${fare}` : "—"}
                        </td>
                        <td className="px-5 py-4 text-steel">
                          {typeof train.confirmedCount === "number" || typeof train.capacity === "number"
                            ? `${train.confirmedCount ?? 0} / ${train.capacity ?? "—"}`
                            : "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                              train.active === false
                                ? "bg-slate-100 text-slate-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {train.active === false ? "Inactive" : "Active"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex min-w-[360px] justify-end gap-2">
                            <Link
                              href={
                                train._id
                                  ? `/dashboard/tickets?trainId=${train._id}`
                                  : "/dashboard/tickets"
                              }
                              className={cn(
                                buttonVariants({ variant: "outline", size: "sm" }),
                                "border border-line bg-white text-steel hover:text-ink"
                              )}
                            >
                              <Ticket className="size-3.5" aria-hidden="true" />
                              Tickets
                            </Link>
                            <Button
                              type="button"
                              size="sm"
                              disabled
                              title="View (coming soon)"
                              className="border border-line bg-white text-steel hover:text-steel"
                            >
                              <Eye className="size-3.5" aria-hidden="true" />
                              View
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled
                              title="Update (coming soon)"
                              className="border border-line bg-white text-steel hover:text-steel"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                              Update
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled
                              title="Delete (coming soon)"
                              className="border border-red-200 bg-white text-red-700 hover:text-red-700"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
