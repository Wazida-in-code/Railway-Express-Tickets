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
  TrainFront,
  Users,
  Warehouse,
} from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/users", label: "User roles", icon: Users },
  { href: "/dashboard/stations", label: "Stations", icon: Warehouse },
  { href: "/dashboard/routes", label: "Routes", icon: Route },
  { href: "/dashboard/trains", label: "Trains", icon: TrainFront },
  { href: "/dashboard/schedules", label: "Schedules", icon: CalendarClock },
  { href: "/dashboard/fares", label: "Fare configuration", icon: ReceiptText },
  { href: "/dashboard/capacity", label: "Journey capacity", icon: Map },
  { href: "/dashboard/bookings", label: "Bookings", icon: Ticket },
  { href: "/dashboard/audit-logs", label: "Audit logs", icon: ScrollText },
]

export function DashboardNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Dashboard" className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon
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
        Admin access will be enforced later.
      </p>
    </nav>
  )
}
