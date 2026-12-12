"use client"

import { useState } from "react"
import { CheckCircle2 } from "lucide-react"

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
  active: boolean
}

const initialValues: TrainFormValues = {
  trainNumber: "",
  name: "",
  active: true,
}

export function TrainForm() {
  const [values, setValues] = useState<TrainFormValues>(initialValues)
  const [saved, setSaved] = useState<TrainFormValues | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO(api): connect this form to train create/update API later.
    setSaved(values)
    console.log("Train form submitted (UI only):", values)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="border-line shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <CardHeader>
          <CardTitle className="font-heading text-2xl tracking-[-0.02em] text-ink">
            Train details
          </CardTitle>
          <CardDescription className="text-steel">
            Enter train information. This form is UI-only for now and does not
            save to the database.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="trainNumber">Train number</Label>
              <Input
                id="trainNumber"
                name="trainNumber"
                placeholder="e.g. R-101"
                value={values.trainNumber}
                onChange={(e) =>
                  setValues((current) => ({
                    ...current,
                    trainNumber: e.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trainName">Train name</Label>
              <Input
                id="trainName"
                name="name"
                placeholder="e.g. Express 101"
                value={values.name}
                onChange={(e) =>
                  setValues((current) => ({ ...current, name: e.target.value }))
                }
                required
              />
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-line bg-mist/40 px-4 py-3">
              <input
                id="active"
                name="active"
                type="checkbox"
                checked={values.active}
                onChange={(e) =>
                  setValues((current) => ({
                    ...current,
                    active: e.target.checked,
                  }))
                }
                className="size-4 rounded border-line text-azure focus:ring-azure"
              />
              <div>
                <Label htmlFor="active" className="text-ink">
                  Active train
                </Label>
                <p className="text-sm text-steel">
                  Inactive trains should not be used for new schedules.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit">Save train</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setValues(initialValues)
                  setSaved(null)
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-line shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <CardHeader>
          <CardTitle className="text-lg text-ink">Preview</CardTitle>
          <CardDescription className="text-steel">
            Last submitted values (local only).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {saved ? (
            <>
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Form captured locally.
              </div>
              <div>
                <p className="text-steel">Train number</p>
                <p className="font-medium text-ink">{saved.trainNumber || "—"}</p>
              </div>
              <div>
                <p className="text-steel">Name</p>
                <p className="font-medium text-ink">{saved.name || "—"}</p>
              </div>
              <div>
                <p className="text-steel">Status</p>
                <p className="font-medium text-ink">{saved.active ? "Active" : "Inactive"}</p>
              </div>
            </>
          ) : (
            <p className="text-steel">Submit the form to preview values here.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
