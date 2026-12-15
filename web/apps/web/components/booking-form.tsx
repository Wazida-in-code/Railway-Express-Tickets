"use client"

import { useEffect, useState, type FormEvent } from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

type Values = {
  name: string
  phone: string
  email: string
}

type FieldErrors = {
  name?: string
  phone?: string
  email?: string
}

type Status =
  | { type: "idle" }
  | { type: "success"; message: string }
  | { type: "error"; message: string }

function validate(values: Values): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()

  if (!name) errors.name = "Full name is required."
  if (!phone) {
    errors.phone = "Phone number is required."
  }
  if (!email) {
    errors.email = "Email is required."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address."
  }

  return errors
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: import("react").ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-ink"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-steel">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

const inputClassName =
  "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-steel/70 transition-colors outline-none focus:border-azure focus:ring-3 focus:ring-azure/15 aria-invalid:border-red-400 aria-invalid:focus:ring-red-100"

export function BookingForm() {
  const [values, setValues] = useState<Values>({
    name: "",
    phone: "",
    email: "",
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>({ type: "idle" })
  const [prefilled, setPrefilled] = useState(false)
  const { data: session } = authClient.useSession()

  // Returning passengers start from their account profile values; the
  // passenger can still edit the snapshot before continuing (UX doc P-05).
  useEffect(() => {
    const user = session?.user as
      | { name?: string; email?: string; phone?: string }
      | undefined
    if (!user || prefilled) return
    setPrefilled(true)
    setValues((current) => ({
      name: current.name || user.name || "",
      phone: current.phone || user.phone || "",
      email: current.email || user.email || "",
    }))
  }, [session, prefilled])

  function update(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors = validate(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setStatus({ type: "idle" })
      return
    }

    const passenger = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim().toLowerCase(),
    }

    // TODO: POST /api/v1/bookings is not wired up yet. Keep the payload for
    // the upcoming review step instead of calling the API.
    setStatus({
      type: "success",
      message:
        "Passenger details captured. Saving the booking is not connected yet.",
    })

    // Placeholder while the API integration is pending; remove with the
    // review step that consumes this payload.
    console.log("[booking] passenger details", passenger)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
      <div>
        <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-ink">
          Passenger details
        </h2>
        <p className="mt-1 text-sm leading-6 text-steel">
          These details go on the ticket. One seat per booking.
        </p>
      </div>

      {status.type === "error" ? (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{status.message}</p>
        </div>
      ) : null}

      {status.type === "success" ? (
        <div
          role="status"
          className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{status.message}</p>
        </div>
      ) : null}

      <Field id="passengerName" label="Full name" error={fieldErrors.name}>
        <input
          id="passengerName"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          aria-invalid={fieldErrors.name ? true : undefined}
          aria-describedby={fieldErrors.name ? "passengerName-error" : undefined}
          className={inputClassName}
          placeholder="Name as printed on the ticket"
        />
      </Field>

      <Field
        id="passengerPhone"
        label="Phone number"
        error={fieldErrors.phone}
        hint="Used for booking updates."
      >
        <input
          id="passengerPhone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          aria-invalid={fieldErrors.phone ? true : undefined}
          aria-describedby={
            fieldErrors.phone
              ? "passengerPhone-error"
              : "passengerPhone-hint"
          }
          className={inputClassName}
          placeholder="+8801XXXXXXXXX"
        />
      </Field>

      <Field
        id="passengerEmail"
        label="Email"
        error={fieldErrors.email}
        hint="The e-ticket is sent here after payment."
      >
        <input
          id="passengerEmail"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={
            fieldErrors.email
              ? "passengerEmail-error"
              : "passengerEmail-hint"
          }
          className={inputClassName}
          placeholder="you@example.com"
        />
      </Field>

      <button
        type="submit"
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Continue to review
      </button>
    </form>
  )
}
