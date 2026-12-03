interface SkeletonProps {
  className?: string
}

/** Placeholder with real dimensions while data loads. Decorative: pair it with an sr-only label. */
export default function Skeleton({ className = '' }: SkeletonProps) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-md bg-white/[0.08] ${className}`} />
}
