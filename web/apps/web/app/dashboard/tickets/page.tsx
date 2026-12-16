export default function DashboardTicketsPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] sm:p-8">
        <p className="text-sm font-medium text-azure">Operations</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          Tickets
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-steel">
          Tickets issued for the selected train will be listed here.
        </p>
      </div>
    </div>
  )
}
