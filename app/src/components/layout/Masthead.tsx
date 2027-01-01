import Link from 'next/link'
import LogoMark from './LogoMark'
import { getCurrentUser, isActivityRequest } from '@/lib/auth/current-user'
import { getCurrentIssue } from '@/lib/db/puzzles'

interface MastheadProps {
  currentPage?: 'about' | 'profile' | 'settings' | 'sign-in'
  issueNo?: number
  vol?: number
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active?: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex items-center min-h-10 text-[15px] transition-colors duration-[180ms] ${
        active
          ? 'text-accent bg-active font-semibold rounded-xl px-3'
          : 'text-ink hover:text-accent'
      }`}
    >
      {children}
    </Link>
  )
}

export default async function Masthead({ currentPage, issueNo, vol }: MastheadProps) {
  // When a page doesn't pass a specific puzzle's number, fall back to the
  // current (latest published) issue so the dateline isn't stuck at Vol. I No. 1.
  const needsIssue = issueNo === undefined || vol === undefined
  const [user, current, inActivity] = await Promise.all([
    getCurrentUser(),
    needsIssue ? getCurrentIssue() : Promise.resolve(null),
    isActivityRequest(),
  ])
  const displayIssue = issueNo ?? current?.issueNo ?? 1
  const displayVol = vol ?? current?.vol ?? 1

  return (
    <header>
      <div className="max-w-[1440px] mx-auto px-4 py-3 sm:px-14 sm:py-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <Link href="/" aria-label="Puddle home">
          <LogoMark />
        </Link>

        <span className="text-sm text-ink-muted tabular-nums">
          Vol. {String(displayVol).padStart(2, '0')}{' '}
          <span className="text-accent">·</span>{' '}
          No. {displayIssue}
        </span>

        <nav aria-label="Account navigation" className="flex w-full sm:w-auto flex-wrap items-center gap-x-4 gap-y-1 sm:gap-x-6">
          <NavLink href="/about" active={currentPage === 'about'}>
            About
          </NavLink>
          {user && (
            <NavLink href="/settings" active={currentPage === 'settings'}>
              Settings
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink href="/profile" active={currentPage === 'profile'}>
                Profile
              </NavLink>
              {/* Inside the Discord Activity the session is your Discord
                  identity (re-established silently on every load), so a
                  sign-out button can't actually sign you out — hide it. */}
              {!inActivity && (
                <form action="/api/auth/signout" method="POST">
                  <button
                    type="submit"
                    className="min-h-10 text-[15px] text-ink hover:text-accent transition-colors duration-[180ms]"
                  >
                    Sign out
                  </button>
                </form>
              )}
            </>
          ) : (
            !inActivity && (
              <NavLink href="/sign-in" active={currentPage === 'sign-in'}>
                Sign in
              </NavLink>
            )
          )}
        </nav>
      </div>

      {/* Hairline rule */}
      <div className="border-b border-hair" />
    </header>
  )
}
