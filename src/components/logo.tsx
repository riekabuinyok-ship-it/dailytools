import Link from "next/link";

/**
 * DailyTools "Swiss Dial" mark — 12-segment precision dial with a compass needle.
 * Vector paths come from the approved Stitch screen
 * ("DailyTools — Logo (Swiss Dial)", node_9072785267257558928).
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="-56 -56 112 112" className={className} aria-hidden="true" focusable="false">
      {/* Top-right 3 segments (12 to 3 o'clock) in sky cyan */}
      <path d="M 3.1 -30.8 A 31 31 0 0 1 15.1 -27.1 L 23.4 -41.9 A 48 48 0 0 0 4.8 -47.8 Z" fill="#0EA5E9" />
      <path d="M 18.0 -25.2 A 31 31 0 0 1 26.8 -15.5 L 41.6 -24.0 A 48 48 0 0 0 27.9 -39.0 Z" fill="#0EA5E9" />
      <path d="M 28.4 -12.4 A 31 31 0 0 1 31.0 -0.5 L 48.0 -0.8 A 48 48 0 0 0 44.0 -19.2 Z" fill="#0EA5E9" />
      {/* Remaining 9 segments in deep cobalt */}
      <path d="M 30.8 3.1 A 31 31 0 0 1 27.1 15.1 L 41.9 23.4 A 48 48 0 0 0 47.8 4.8 Z" fill="#0037B0" />
      <path d="M 25.2 18.0 A 31 31 0 0 1 15.5 26.8 L 24.0 41.6 A 48 48 0 0 0 39.0 27.9 Z" fill="#0037B0" />
      <path d="M 12.4 28.4 A 31 31 0 0 1 0.5 31.0 L 0.8 48.0 A 48 48 0 0 0 19.2 44.0 Z" fill="#0037B0" />
      <path d="M -3.1 30.8 A 31 31 0 0 1 -15.1 27.1 L -23.4 41.9 A 48 48 0 0 0 -4.8 47.8 Z" fill="#0037B0" />
      <path d="M -18.0 25.2 A 31 31 0 0 1 -26.8 15.5 L -41.6 24.0 A 48 48 0 0 0 -27.9 39.0 Z" fill="#0037B0" />
      <path d="M -28.4 12.4 A 31 31 0 0 1 -31.0 0.5 L -48.0 0.8 A 48 48 0 0 0 -44.0 19.2 Z" fill="#0037B0" />
      <path d="M -30.8 -3.1 A 31 31 0 0 1 -27.1 -15.1 L -41.9 -23.4 A 48 48 0 0 0 -47.8 -4.8 Z" fill="#0037B0" />
      <path d="M -25.2 -18.0 A 31 31 0 0 1 -15.5 -26.8 L -24.0 -41.6 A 48 48 0 0 0 -39.0 -27.9 Z" fill="#0037B0" />
      <path d="M -12.4 -28.4 A 31 31 0 0 1 -0.5 -31.0 L -0.8 -48.0 A 48 48 0 0 0 -19.2 -44.0 Z" fill="#0037B0" />
      {/* Precision needle angled to 1:30 */}
      <g transform="rotate(45)">
        <path d="M 0 -54 L 11 4 L 0 22 L -11 4 Z" fill="#0EA5E9" />
        <path d="M 0 -12 L 5 3 L 0 12 L -5 3 Z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

/** Header/footer lockup: dial mark + Space Grotesk wordmark (theme-aware text colour). */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="DailyTools home">
      <LogoMark className="h-9 w-9 shrink-0 transition-transform duration-state-change group-hover:scale-105" />
      {!compact && <span className="font-headline text-title-lg font-bold tracking-tight text-on-surface">DailyTools</span>}
    </Link>
  );
}
