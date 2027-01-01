'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-5 text-center py-16 relative overflow-hidden">
      <div className="w-full max-w-[480px]">
        <div className="puddle-question mb-7" aria-hidden="true" />
        <p className="text-[15px] font-semibold text-accent tracking-[0.15px] mb-4">
          Something went wrong
        </p>
        <h1 className="text-[42px] font-medium leading-[1.04] tracking-[-0.8px] mb-5">
          We hit a snag on our end.
        </h1>
        <p className="text-[17px] text-ink-muted leading-[1.65] mb-10">
          Try again or head back to the daily puzzle.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-btn text-[17px] font-medium text-paper transition-all duration-[180ms] hover:-translate-y-px"
            style={{ background: 'var(--color-accent)', boxShadow: 'var(--shadow-btn)', border: 'none', fontFamily: 'inherit', cursor: 'pointer' }}
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-btn text-[17px] font-medium text-ink border border-hair-strong transition-all duration-[180ms] hover:-translate-y-px"
            style={{ background: 'var(--color-paper)' }}
          >
            Back to the column
          </Link>
        </div>
      </div>
    </main>
  )
}
