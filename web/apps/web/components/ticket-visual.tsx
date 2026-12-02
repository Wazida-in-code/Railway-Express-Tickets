import { Clock3, TicketCheck, TrainFront } from "lucide-react"

import { BrandMark } from "@/components/brand-mark"

export function TicketVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[430px]">
      <p className="sr-only">
        Sample e-ticket for a journey from Dhaka to Chattogram.
      </p>

      <div aria-hidden="true" className="relative lg:rotate-[-2.5deg]">
        <div className="absolute -inset-8 rounded-full bg-azure/20 blur-3xl" />

        <div className="absolute inset-x-5 -bottom-2.5 top-5 rounded-[1.75rem] border border-white/15 bg-white/[0.04]" />

        <div className="relative overflow-hidden rounded-[1.75rem] bg-white shadow-[0_38px_80px_-30px_rgba(2,10,25,0.9)] ring-1 ring-white/60">
          <div className="flex">
            <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <BrandMark className="size-7 shrink-0" />
                  <span className="truncate font-heading text-[13px] font-semibold tracking-[-0.02em] text-ink">
                    Railway Express
                  </span>
                </div>
                <span className="hidden shrink-0 rounded-full bg-mist px-2.5 py-1 font-mono text-[10px] font-medium text-steel min-[360px]:inline-block">
                  E-ticket
                </span>
              </div>

              <div className="mt-7 flex items-start justify-between gap-1 sm:gap-2">
                <div className="shrink-0">
                  <p className="font-mono text-[11px] text-steel">07:30</p>
                  <p className="mt-1.5 font-heading text-[17px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[22px]">
                    Dhaka
                  </p>
                </div>

                <div className="mt-0.5 flex min-w-0 flex-1 flex-col items-center gap-1.5 px-0.5 sm:px-1">
                  <div className="flex w-full items-center gap-1">
                    <span className="size-1.5 shrink-0 rounded-full bg-azure" />
                    <span className="h-px flex-1 border-t border-dashed border-azure/35" />
                    <TrainFront
                      className="size-4 shrink-0 text-azure"
                      aria-hidden="true"
                    />
                    <span className="h-px flex-1 border-t border-dashed border-azure/35" />
                    <span className="size-1.5 shrink-0 rounded-full border border-azure/50" />
                  </div>
                  <span className="font-mono text-[10px] text-steel">
                    5h 50m
                  </span>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-mono text-[11px] text-steel">13:20</p>
                  <p className="mt-1.5 font-heading text-[17px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[22px]">
                    Chattogram
                  </p>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-2 border-t border-dashed border-line pt-4">
                <div>
                  <p className="text-[10px] font-medium text-steel">Date</p>
                  <p className="mt-1 text-[12px] font-semibold text-ink sm:text-[13px]">
                    Sat, 12 Dec
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-steel">Class</p>
                  <p className="mt-1 text-[12px] font-semibold text-ink sm:text-[13px]">
                    Standard
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-steel">
                    Passengers
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-ink sm:text-[13px]">
                    1 adult
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-12 shrink-0 flex-col items-center justify-between border-l border-dashed border-line bg-mist/70 py-5 sm:w-[76px] sm:py-6">
              <TicketCheck className="size-5 text-azure" aria-hidden="true" />
              <p className="rotate-180 font-mono text-[10px] font-medium tracking-[0.14em] text-steel [writing-mode:vertical-rl]">
                E-ticket
              </p>
              <div className="h-7 w-9 bg-[repeating-linear-gradient(90deg,#081B34_0px,#081B34_1.5px,transparent_1.5px,transparent_4px)] opacity-30" />
            </div>
          </div>
        </div>

        <div className="absolute -bottom-4 left-3 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12px] font-medium text-ink shadow-[0_12px_30px_-12px_rgba(3,12,28,0.55)] ring-1 ring-line/80 sm:left-5 sm:text-[13px]">
          <Clock3 className="size-3.5 text-azure" aria-hidden="true" />
          Seat held for 10 minutes
        </div>
      </div>
    </div>
  )
}
