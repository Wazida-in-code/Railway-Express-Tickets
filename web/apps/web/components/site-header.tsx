"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"

import { BrandMark } from "@/components/brand-mark"
import { authClient } from "@/lib/auth-client"

const navLinks = [
  { label: "Search", href: "#search" },
  { label: "Stations & routes", href: "/stations" },
]

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target
      const header = menuButtonRef.current?.closest("header")

      if (target instanceof Node && header && !header.contains(target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("pointerdown", handlePointerDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleSignOut() {
    await authClient.signOut()
    closeMenu()
    router.push("/")
    router.refresh()
  }

  const user = session?.user
  const avatarSrc = user?.image || "/avatar-placeholder.svg"
  const displayName = user?.name || user?.email || "Account"

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 w-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-4"
        >
          <BrandMark className="size-9 shrink-0" />
          <span className="font-heading text-[17px] font-semibold tracking-[-0.025em] text-ink">
            Railway Express
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-steel transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link
              href="/dashboard"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-steel transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
            >
              Dashboard
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-mist" aria-hidden="true" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full border border-line px-2 py-1.5 pr-3 transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              >
                <img
                  src={avatarSrc}
                  alt=""
                  className="size-7 rounded-full object-cover bg-mist"
                />
                <span className="max-w-32 truncate text-sm font-medium text-ink">
                  {displayName}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-steel transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-3.5 py-2 text-sm font-medium text-steel transition-colors hover:bg-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-ink px-4.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 md:hidden"
        >
          {menuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
          <span className="sr-only">
            {menuOpen ? "Close menu" : "Open menu"}
          </span>
        </button>
      </div>

      {menuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-line bg-white px-5 pb-5 pt-2 shadow-[0_24px_40px_-28px_rgba(8,27,52,0.35)] md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
              >
                Dashboard
              </Link>
            ) : null}
          </nav>
          <div className="mt-3 grid gap-2 border-t border-line pt-4">
            {isPending ? (
              <div className="h-11 animate-pulse rounded-full bg-mist" aria-hidden="true" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-mist/60 px-3 py-3">
                  <img
                    src={avatarSrc}
                    alt=""
                    className="size-9 rounded-full object-cover bg-white"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {displayName}
                    </p>
                    {user.email ? (
                      <p className="truncate text-xs text-steel">{user.email}</p>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-11 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={closeMenu}
                  className="flex h-11 items-center justify-center rounded-full border border-line text-sm font-semibold text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex h-11 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white transition-colors hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
