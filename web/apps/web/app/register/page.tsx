import type { Metadata } from "next"

import { RegisterForm } from "@/components/register-form"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Create account | Railway Express",
  description:
    "Create a passenger account to book railway tickets and manage your bookings.",
}

export default function RegisterPage() {
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <SiteHeader />
      <main className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="mx-auto max-w-xl rounded-[2rem] border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgba(8,27,52,0.35)] sm:p-8">
            <div className="mb-8">
              <p className="text-sm font-medium text-azure">Passenger account</p>
              <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Create your account
              </h1>
              <p className="mt-3 text-[15px] leading-7 text-steel">
                Register to book tickets, pay securely, and view your booking
                history. New accounts are created as passenger accounts.
              </p>
            </div>

            <RegisterForm />
          </div>
        </div>
      </main>
    </div>
  )
}
