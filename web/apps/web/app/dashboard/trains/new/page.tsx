import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { TrainForm } from "@/components/train-form"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export default function NewTrainPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-azure">Catalog</p>
            <h1 className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              New train
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-7 text-steel">
              Add a new train to the system. The train will be saved with your account as the creator.
            </p>
          </div>
          <Link href="/dashboard/trains" className={cn(buttonVariants({ variant: "outline" }))}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to trains
          </Link>
        </div>
      </div>

      <TrainForm />
    </div>
  )
}
