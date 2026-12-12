"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { canAccessDashboardPath, normalizeRole } from "@/lib/dashboard-access"

export function DashboardGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role)
  const allowed = canAccessDashboardPath(role, pathname)

  useEffect(() => {
    if (isPending) return
    if (!session?.user) {
      router.replace("/sign-in")
      return
    }
    if (!allowed) {
      router.replace("/dashboard")
    }
  }, [allowed, isPending, router, session?.user])

  if (isPending) {
    return (
      <div className="flex items-center gap-3 rounded-[1.5rem] border border-line bg-white px-6 py-10 text-sm text-steel">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Checking access...
      </div>
    )
  }

  if (!session?.user || !allowed) {
    return null
  }

  return <>{children}</>
}
