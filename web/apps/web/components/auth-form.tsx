"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { safeNext } from "@/lib/navigation"

type Mode = "sign-in" | "sign-up"

type Values = {
  name: string
  phone: string
  email: string
  password: string
}

type FieldErrors = {
  name?: string
  phone?: string
  email?: string
  password?: string
}

function validate(mode: Mode, values: Values): FieldErrors {
  const errors: FieldErrors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = "Email is required."
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address."
  }

  if (!values.password) {
    errors.password = "Password is required."
  }

  if (mode === "sign-up") {
    if (!values.name.trim()) errors.name = "Full name is required."
    if (!values.phone.trim()) errors.phone = "Phone number is required."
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

type AuthFormProps = {
  // Where to go after a successful sign in or sign up.
  next?: string
  initialMode?: Mode
}

export function AuthForm({ next, initialMode = "sign-in" }: AuthFormProps) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [values, setValues] = useState<Values>({
    name: "",
    phone: "",
    email: "",
    password: "",
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const returnUrl = safeNext(next)

  // Already signed in (or just signed in): continue to the booking page.
  useEffect(() => {
    if (!session || isPending) return
    router.replace(returnUrl)
    router.refresh()
  }, [session, isPending, returnUrl, router])

  function update(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setNotice(null)
    setFieldErrors((current) => {
      if (!current[field]) return current
      const nextErrors = { ...current }
      delete nextErrors[field]
      return nextErrors
    })
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode)
    setFieldErrors({})
    setError(null)
    setNotice(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const errors = validate(mode, values)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setError(null)
      return
    }

    setIsSubmitting(true)
    setError(null)

    const email = values.email.trim().toLowerCase()

    const { error: requestError } =
      mode === "sign-in"
        ? await authClient.signIn.email({
            email,
            password: values.password,
          })
        : await authClient.signUp.email({
            name: values.name.trim(),
            email,
            password: values.password,
            phone: values.phone.trim(),
          } as {
            name: string
            email: string
            password: string
            phone: string
          })

    if (requestError) {
      setError(
        requestError.message ||
          (mode === "sign-in"
            ? "Sign in failed. Check your email and password."
            : "Registration failed. Check your details and try again."),
      )
      setIsSubmitting(false)
      return
    }

    // The session effect above performs the redirect to `returnUrl`; the
    // notice covers the moment before the session state arrives.
    setNotice(
      isSigningIn
        ? "Signed in. Taking you back..."
        : "Account created. Taking you back...",
    )
    setIsSubmitting(false)
    router.refresh()
  }

  const isSigningIn = mode === "sign-in"

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div
        role="group"
        aria-label="Choose sign in or create account"
        className="grid grid-cols-2 gap-1 rounded-full border border-line bg-mist/60 p-1"
      >
        <button
          type="button"
          onClick={() => switchMode("sign-in")}
          aria-pressed={isSigningIn}
          className={
            isSigningIn
              ? "rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              : "rounded-full px-4 py-2.5 text-sm font-medium text-steel transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
          }
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode("sign-up")}
          aria-pressed={!isSigningIn}
          className={
            !isSigningIn
              ? "rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              : "rounded-full px-4 py-2.5 text-sm font-medium text-steel transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
          }
        >
          Create account
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      ) : null}

      {!isSigningIn ? (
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
      ) : null}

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

      {!isSigningIn ? (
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
      ) : null}

      <Field id="password" label="Password" error={fieldErrors.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSigningIn ? "current-password" : "new-password"}
          value={values.password}
          onChange={(e) => update("password", e.target.value)}
          aria-invalid={fieldErrors.password ? true : undefined}
          aria-describedby={fieldErrors.password ? "password-error" : undefined}
          className={inputClassName}
          placeholder={isSigningIn ? "Your password" : "At least 8 characters"}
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
            {isSigningIn ? "Signing in..." : "Creating account..."}
          </>
        ) : isSigningIn ? (
          "Sign in"
        ) : (
          "Create account"
        )}
      </button>

      <p className="text-center text-sm text-steel">
        {isSigningIn ? (
          <>
            New to Railway Express?{" "}
            <button
              type="button"
              onClick={() => switchMode("sign-up")}
              className="font-medium text-azure hover:text-azure-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 rounded-sm"
            >
              Create an account
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("sign-in")}
              className="font-medium text-azure hover:text-azure-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 rounded-sm"
            >
              Sign in
            </button>
          </>
        )}
      </p>

    </form>
  )
}
