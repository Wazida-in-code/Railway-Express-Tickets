// Only same-site paths may be used as a return target, so a crafted `next`
// cannot bounce the user to another origin.
export function safeNext(value: string | undefined | null) {
  const next = (value ?? "").trim()
  if (!next.startsWith("/") || next.startsWith("//")) return "/"
  // Never bounce back to the auth page itself.
  if (next.startsWith("/sign-in")) return "/"
  return next
}
