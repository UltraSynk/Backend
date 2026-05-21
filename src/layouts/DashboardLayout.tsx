import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { LogOut, Menu, Settings, X } from 'lucide-react'
import { LandingBackdrop } from '@/components/LandingBackdrop'
import { DashboardHeaderActions } from '@/components/dashboard/DashboardHeaderActions'
import { ProfileSettingsModal } from '@/components/dashboard/ProfileSettingsModal'
import { useAuth } from '@/context/AuthContext'
import { dashboardSidebarLinks } from '@/lib/dashboard-features'
import { personInitials, resolveDisplayName } from '@/lib/profile-storage'
import { cn } from '@/lib/cn'

const LOGO_SRC = '/logo.png'

export function DashboardLayout() {
  const { user, signOut } = useAuth()
  const displayName = resolveDisplayName(user)
  const initials = personInitials(user?.fullName, user?.email)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false)
  const profileWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => {
      if (mq.matches) setSidebarOpen(true)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const closeNavIfNarrow = () => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setSidebarOpen(false)
    }
  }

  useEffect(() => {
    if (!profileOpen) return
    const close = () => setProfileOpen(false)
    const onPointer = (e: PointerEvent) => {
      if (profileWrapRef.current?.contains(e.target as Node)) return
      close()
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [profileOpen])

  const openProfileSettings = () => {
    setProfileSettingsOpen(true)
    setProfileOpen(false)
  }

  return (
    <>
      <ProfileSettingsModal
        open={profileSettingsOpen}
        onClose={() => setProfileSettingsOpen(false)}
        email={user?.email}
        onSignOut={() => {
          void signOut()
          setSidebarOpen(false)
        }}
      />
      <LandingBackdrop />
      <div className="relative z-10 flex min-h-screen text-ink">
        <button
          type="button"
          className={cn(
            'fixed inset-0 z-40 bg-void/40 backdrop-blur-sm transition-opacity lg:hidden',
            sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          aria-hidden={!sidebarOpen}
          tabIndex={sidebarOpen ? 0 : -1}
          onClick={() => setSidebarOpen(false)}
        />

        <aside
          id="dashboard-sidebar"
          className={cn(
            'glass-sidebar fixed inset-y-0 left-0 z-50 flex w-[min(17rem,86vw)] flex-col px-4 py-6 transition-transform duration-300',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          )}
          aria-label="Dashboard navigation"
        >
          <div className="flex shrink-0 items-start justify-between gap-2">
            <Link
              to="/dashboard"
              className="inline-flex min-w-0 flex-1 items-center no-underline outline-offset-4"
              onClick={() => closeNavIfNarrow()}
            >
              <img
                src={LOGO_SRC}
                alt="UltraSynk.com"
                className="h-12 w-auto max-w-full object-contain object-left sm:h-[3.25rem]"
                width={1344}
                height={44}
                decoding="async"
              />
            </Link>
            <button
              type="button"
              className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-void/80 transition hover:bg-plum/35 hover:text-void focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet/70 lg:hidden"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" strokeWidth={2.25} aria-hidden />
            </button>
          </div>

          <nav className="mt-9 flex flex-1 flex-col gap-3 overflow-y-auto pb-4">
            {dashboardSidebarLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => closeNavIfNarrow()}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-full py-2.5 pl-3 pr-3 text-sm font-medium no-underline transition border-l-[3px]',
                    isActive
                      ? 'border-abyss bg-plum/50 text-abyss shadow-sm'
                      : 'border-transparent text-void/85 hover:bg-plum/25 hover:text-abyss',
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
                <span className="min-w-0 leading-snug">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto border-t border-violet/15 pt-6">
            <div className="flex w-full items-center gap-2.5">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet/25 bg-plum/45 font-display text-xs font-semibold uppercase tracking-wide text-abyss shadow-sm ring-2 ring-white/40"
                title={displayName}
                aria-label={`Profile: ${displayName || 'signed-in user'}`}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-void">{displayName}</p>
                {user?.email ? (
                  <p className="truncate text-xs font-medium text-void/70">{user.email}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  openProfileSettings()
                  closeNavIfNarrow()
                }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-void/60 outline-offset-2 transition hover:bg-plum/35 hover:text-void focus-visible:outline-2 focus-visible:outline-[#722f61]/50"
                aria-label="Profile settings"
                title="Profile settings"
              >
                <Settings className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </button>
            </div>
            <button
              type="button"
              className="glass-chip mt-5 flex w-full items-center justify-center gap-2 px-3 py-3 text-sm font-semibold text-void transition hover:brightness-105"
              onClick={() => {
                void signOut()
                setSidebarOpen(false)
              }}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Sign out
            </button>
          </div>
        </aside>

        <div
          className={cn(
            'flex min-h-screen min-w-0 flex-1 flex-col transition-[padding] duration-300',
            sidebarOpen && 'lg:pl-[min(17rem,86vw)]',
          )}
        >
          <header className="glass-toolbar sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 rounded-none border-x-0 border-t-0 px-4 sm:h-[3.75rem] sm:px-6">
            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-void/85 transition hover:bg-plum/35 hover:text-void"
              aria-expanded={sidebarOpen}
              aria-controls="dashboard-sidebar"
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <Menu
                className="h-5 w-5"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              />
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
              <DashboardHeaderActions />

              <div ref={profileWrapRef} className="relative">
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-plum font-sans text-sm font-bold uppercase text-abyss shadow-sm ring-1 ring-white/30 transition hover:brightness-105 sm:h-10 sm:w-10"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  onClick={() => setProfileOpen((o) => !o)}
                  title={displayName}
                >
                  {initials}
                </button>
                {profileOpen ? (
                  <div
                    role="menu"
                    className="glass-card absolute right-0 top-[calc(100%+0.5rem)] z-50 min-w-[12rem] rounded-xl py-1 shadow-xl"
                  >
                    <div className="border-b border-violet/15 px-3 py-2">
                      <p className="truncate text-sm font-medium text-void">{displayName}</p>
                      {user?.email ? (
                        <p className="truncate text-xs text-void/60">{user.email}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium text-void transition hover:bg-plum/40"
                      onClick={openProfileSettings}
                    >
                      <Settings className="h-4 w-4 opacity-80" aria-hidden strokeWidth={1.75} />
                      Profile settings
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium text-void transition hover:bg-plum/40"
                      onClick={() => {
                        void signOut()
                        setProfileOpen(false)
                      }}
                    >
                      <LogOut className="h-4 w-4 opacity-80" aria-hidden />
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <main className="min-w-0 flex-1 px-3 py-5 sm:px-5 sm:py-7">
            <div className="mx-auto w-full min-w-0 max-w-7xl">
              <div className="glass-shell animate-page-fade-in p-5 sm:p-7 lg:p-8">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>
    </>
  )
}
