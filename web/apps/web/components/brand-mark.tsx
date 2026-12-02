type BrandMarkProps = {
  className?: string
}

/**
 * Small railway-track mark used beside the wordmark and on the e-ticket.
 * Decorative only, so it stays hidden from assistive technology.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
    >
      <rect width="36" height="36" rx="11" fill="#081B34" />
      <path
        d="M13 9v18M23 9v18"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M13 14h10M13 25h10"
        stroke="#8FB4E8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M13 19.5h10" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
