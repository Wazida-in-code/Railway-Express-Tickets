import { Hero } from "@/components/hero"
import { SiteHeader } from "@/components/site-header"

export default function Page() {
  return (
    <div className="min-h-svh bg-paper [color-scheme:light]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-azure"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <Hero />
      </main>
    </div>
  )
}
