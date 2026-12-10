"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

type FieldErrors = {
  name?: string
  email?: string
  phone?: string
  password?: string
  confirmPassword?: string
}

type Status =
  | { type: "idle" }
  | { type: "submitting" }
  | { type: "success"; message: string }
  | { type: "error"; message: string }

function validate(values: {
  name: string
  email: string
  phone: string
  password: string
  confirmPassword: string
}): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()

  if (!name) errors.name = "Full name is required."
  if (!email) {
    errors.email = "Email is required."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address."
  }
  if (!phone) {
    errors.phone = "Phone number is required."
  }
  if (!values.password) {
    errors.password = "Password is required."
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters."
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password."
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match."
  }

  return errors
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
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
      ) : null}
    </div>
  )
}

const inputClassName =
  "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-steel/70 transition-colors outline-none focus:border-azure focus:ring-3 focus:ring-azure/15 aria-invalid:border-red-400 aria-invalid:focus:ring-red-100"

export function RegisterForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>({ type: "idle" })

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validate(values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setStatus({ type: "idle" })
      return
    }

    setStatus({ type: "submitting" })

    // TODO(auth): Replace this placeholder with Better Auth sign-up integration.
    // Planned wiring: call the configured auth endpoint, then redirect/sign in.
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "")
    if (!apiBaseUrl) {
      setStatus({
        type: "error",
        message:
          "Signup UI is ready, but auth is not connected yet. Set NEXT_PUBLIC_API_URL and connect the Better Auth signup endpoint in the next step.",
      })
      return
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/auth/sign-up/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          phone: values.phone.trim(),
          password: values.password,
        }),
      })

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: { message?: string }; message?: string }
          | null
        setStatus({
          type: "error",
          message:
            data?.error?.message ||
            data?.message ||
            "Registration failed. Please check your details and try again.",
        })
        return
      }

      setStatus({
        type: "success",
        message: "Account created. You can now sign in.",
      })
      setValues({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      })
    } catch {
      setStatus({
        type: "error",
        message:
          "Unable to reach the authentication service. Please try again.",
      })
    }
  }

  const isSubmitting = status.type === "submitting"

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

      <Field id="name" label="Full name" error={fieldErrors.name}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          aria-invalid={fieldErrors.name ? true : undefined}
          aria-describedby={fieldErrors.name ? "name-error" : undefined}
          className={inputClassName}
          placeholder="Your full name"
        />
      </Field>

      <Field id="email" label="Email" error={fieldErrors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          className={inputClassName}
          placeholder="you@example.com"
        />
      </Field>

      <Field id="phone" label="Phone number" error={fieldErrors.phone}>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          aria-invalid={fieldErrors.phone ? true : undefined}
          aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
          className={inputClassName}
          placeholder="+8801XXXXXXXXX"
        />
      </Field>

      <Field id="password" label="Password" error={fieldErrors.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => update("password", e.target.value)}
          aria-invalid={fieldErrors.password ? true : undefined}
          aria-describedby={
            fieldErrors.password ? "password-error" : "password-hint"
          }
          className={inputClassName}
          placeholder="Create a password"
        />
        {!fieldErrors.password ? (
          <p id="password-hint" className="mt-1.5 text-sm text-steel">
            Use at least 8 characters.
          </p>
        ) : null}
      </Field>

      <Field
        id="confirmPassword"
        label="Confirm password"
        error={fieldErrors.confirmPassword}
      >
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          aria-invalid={fieldErrors.confirmPassword ? true : undefined}
          aria-describedby={
            fieldErrors.confirmPassword ? "confirmPassword-error" : undefined
          }
          className={inputClassName}
          placeholder="Re-enter your password"
        />
      </Field>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Creating account...
          </>
        ) : (
          "Create account"
        )}
      </button>

      <p className="text-center text-sm text-steel">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-azure hover:text-azure-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 rounded-sm"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}

