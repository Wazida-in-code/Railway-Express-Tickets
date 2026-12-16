"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarClock,
  LayoutDashboard,
  Map,
  ReceiptText,
  Route,
  ScrollText,
  ShieldCheck,
  Ticket,
  TicketCheck,
  TrainFront,
  Users,
  Warehouse,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { authClient } from "@/lib/auth-client"
import { dashboardLinks, normalizeRole } from "@/lib/dashboard-access"

const icons = {
  "/dashboard": LayoutDashboard,
  "/dashboard/users": Users,
  "/dashboard/stations": Warehouse,
  "/dashboard/routes": Route,
  "/dashboard/trains": TrainFront,
  "/dashboard/tickets": TicketCheck,
  "/dashboard/schedules": CalendarClock,
  "/dashboard/fares": ReceiptText,
  "/dashboard/capacity": Map,
  "/dashboard/bookings": Ticket,
  "/dashboard/audit-logs": ScrollText,
} as const

export function DashboardNav() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const role = normalizeRole((session?.user as { role?: unknown } | undefined)?.role)

  const items = dashboardLinks.filter((item) => (role ? item.roles.includes(role) : false))

  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {items.map((item) => {
        const Icon = icons[item.href as keyof typeof icons] || LayoutDashboard
        const active =
          item.href === "/dashboard"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure",
              active
                ? "bg-ink text-white"
                : "text-steel hover:bg-mist hover:text-ink"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        )
      })}
      <p className="flex items-center gap-2 px-3 pt-4 text-xs text-steel">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        Access is limited by your role.
      </p>
    </nav>
  )
}
