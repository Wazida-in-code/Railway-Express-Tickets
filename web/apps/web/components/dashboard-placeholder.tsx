type DashboardPlaceholderProps = {
  eyebrow: string
  title: string
  description: string
}

export function DashboardPlaceholder({
  eyebrow,
  title,
  description,
}: DashboardPlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] sm:p-8">
        <p className="text-sm font-medium text-azure">{eyebrow}</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-steel">
          {description}
        </p>
      </div>

      <div className="rounded-[1.75rem] border border-dashed border-line bg-white/70 p-8 text-sm text-steel">
        This admin page is planned and will be implemented in a later step.
      </div>
    </div>
  )
}
