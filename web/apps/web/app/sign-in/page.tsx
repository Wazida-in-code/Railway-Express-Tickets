import type { Metadata } from "next"

import { AuthForm } from "@/components/auth-form"
import { SiteHeader } from "@/components/site-header"
import { safeNext } from "@/lib/navigation"

export const metadata: Metadata = {
  title: "Sign in | Railway Express",
  description:
    "Sign in or create an account to book railway tickets and manage your bookings.",
}

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const next = safeNext(firstValue(params.next))
  const isBooking = next.startsWith("/booking")

  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="mx-auto max-w-xl rounded-[2rem] border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgba(8,27,52,0.35)] sm:p-8">
            <div className="mb-8">
              <p className="text-sm font-medium text-azure">Passenger account</p>
              <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Sign in to continue
              </h1>
              <p className="mt-3 text-[15px] leading-7 text-steel">
                {isBooking
                  ? "Booking requires a passenger account. Sign in or create one and you will return to your selected train."
                  : "Sign in or create an account to book tickets and view your booking history."}
              </p>
            </div>

            <AuthForm next={next} />
          </div>
        </div>
      </main>
    </div>
  )
}
