export const dynamic = 'force-dynamic'

import Link from 'next/link'
import Masthead from '@/components/layout/Masthead'
import Footer from '@/components/layout/Footer'

export const metadata = {
  title: '404 — An issue we never printed — puddle',
}

export default function NotFound() {
  return (
    <>
      <Masthead />
      <main className="flex-1 flex flex-col items-center justify-center px-5 text-center py-16 relative overflow-hidden">
        <div className="w-full max-w-[480px]">
          <div className="puddle-question mb-7" aria-hidden="true" />
          <p className="text-[15px] font-semibold text-accent tracking-[0.15px] mb-4">
            404
          </p>
          <h1 className="text-[42px] font-medium leading-[1.04] tracking-[-0.8px] mb-5">
            This page doesn't appear in our archive.
          </h1>
          <p className="text-[17px] text-ink-muted leading-[1.65] mb-10">
            It may have been an old link, a puzzle we edited out, or a future issue we haven't gotten to yet.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/puzzle"
              className="px-6 py-3 rounded-btn text-[17px] font-medium text-paper transition-all duration-[180ms] hover:-translate-y-px"
              style={{ background: 'var(--color-accent)', boxShadow: 'var(--shadow-btn)' }}
            >
              Read today's puzzle
            </Link>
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
      <Footer />
    </>
  )
}
