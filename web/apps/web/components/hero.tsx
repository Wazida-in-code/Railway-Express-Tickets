import { JourneySearch } from "@/components/journey-search"
import { TicketVisual } from "@/components/ticket-visual"

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-center overflow-hidden bg-ink"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M-120 640C180 540 420 720 720 560C960 432 1200 520 1560 360"
          stroke="white"
          strokeOpacity="0.07"
          strokeWidth="1.5"
          strokeDasharray="3 12"
        />
        <circle cx="180" cy="610" r="4" stroke="white" strokeOpacity="0.12" />
        <circle cx="720" cy="560" r="5" fill="#2563EB" fillOpacity="0.25" />
        <circle cx="1240" cy="445" r="4" stroke="white" strokeOpacity="0.12" />
      </svg>

      <div className="relative mx-auto w-full max-w-[1200px] px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:pb-20 lg:pt-20">
        <div className="grid grid-cols-1 gap-y-10 motion-safe:animate-rise lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-x-16 lg:gap-y-14">
          <div className="order-1 min-w-0 lg:self-center">
            <h1
              id="hero-heading"
              className="font-heading text-[2.25rem] font-semibold leading-[0.95] tracking-[-0.045em] text-white min-[380px]:text-[2.75rem] sm:text-[clamp(2.75rem,5.2vw,4.5rem)]"
            >
              Book your seat.
              <span className="block">Skip the queue.</span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-[16px] leading-[1.65] text-white/70 sm:text-[17px]">
              Search every route on the network, compare departures and fares,
              and hold your seat for 10 minutes while you pay. Your e-ticket
              arrives by email.
            </p>
          </div>

          <div className="order-3 min-w-0 lg:order-2 lg:justify-self-end lg:self-center">
            <TicketVisual />
          </div>

          <div className="order-2 min-w-0 lg:order-3 lg:col-span-2">
            <JourneySearch />
          </div>
        </div>
      </div>
    </section>
  )
}
