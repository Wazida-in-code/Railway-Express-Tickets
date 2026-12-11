import Link from "next/link"
import {
  ArrowRight,
  CalendarClock,
  ReceiptText,
  Route,
  Ticket,
  TrainFront,
  Users,
  Warehouse,
} from "lucide-react"

const cards = [
  {
    href: "/dashboard/users",
    title: "User roles",
    description: "View users and change roles between Passenger, Operator, and Admin.",
    icon: Users,
  },
  {
    href: "/dashboard/stations",
    title: "Stations",
    description: "Manage station codes, names, and active status.",
    icon: Warehouse,
  },
  {
    href: "/dashboard/routes",
    title: "Routes",
    description: "Define ordered route stops and segment distances.",
    icon: Route,
  },
  {
    href: "/dashboard/trains",
    title: "Trains",
    description: "Manage train numbers, names, and active status.",
    icon: TrainFront,
  },
  {
    href: "/dashboard/schedules",
    title: "Schedules",
    description: "Create schedule templates and generate journeys.",
    icon: CalendarClock,
  },
  {
    href: "/dashboard/fares",
    title: "Fare configuration",
    description: "Configure distance slabs and service charge.",
    icon: ReceiptText,
  },
  {
    href: "/dashboard/bookings",
    title: "Bookings",
    description: "Review bookings and ticket/payment status.",
    icon: Ticket,
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] sm:p-8">
        <p className="text-sm font-medium text-azure">Overview</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          Admin dashboard
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-steel">
          This dashboard will be protected in a future step. For now, use it to
          manage the core admin areas. The User roles page is implemented first.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-[1.5rem] border border-line bg-white p-5 shadow-[0_20px_50px_-45px_rgba(8,27,52,0.35)] transition-colors hover:border-azure/30 hover:bg-mist/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-mist text-ink">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <ArrowRight
                  className="size-4 text-steel transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-ink">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-steel">{card.description}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
