import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bell, CircleHelp, Loader2, Plus } from 'lucide-react'
import { Modal } from '@/components/dashboard/Modal'
import { cn } from '@/lib/cn'

type Notice = { id: string; title: string; subtitle: string; time: string }

const INITIAL_NOTICES: Notice[] = [
  { id: '1', title: 'Sync cluster healthy', subtitle: 'All replicas acknowledged last heartbeat.', time: '2 min ago' },
  { id: '2', title: 'Edge job queue', subtitle: '3 jobs waiting under soft limit.', time: '18 min ago' },
  { id: '3', title: 'Model refresh', subtitle: 'Scheduled window completed without errors.', time: '1 hr ago' },
]

export function DashboardHeaderActions() {
  const [newSyncOpen, setNewSyncOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [notifyOpen, setNotifyOpen] = useState(false)
  const [notices, setNotices] = useState<Notice[]>(() => [...INITIAL_NOTICES])
  const [syncName, setSyncName] = useState('')
  const [syncBusy, setSyncBusy] = useState(false)
  const [syncDone, setSyncDone] = useState(false)

  const notifyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!newSyncOpen) {
      setSyncDone(false)
      setSyncBusy(false)
      setSyncName('')
    }
  }, [newSyncOpen])

  useEffect(() => {
    if (!notifyOpen) return
    const close = () => setNotifyOpen(false)
    const onPointer = (e: PointerEvent) => {
      if (notifyRef.current?.contains(e.target as Node)) return
      close()
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [notifyOpen])

  const dismissNotice = (id: string) => {
    setNotices((n) => n.filter((x) => x.id !== id))
  }

  const markAllRead = () => {
    setNotices([])
    setNotifyOpen(false)
  }

  const submitNewSync = (e: FormEvent) => {
    e.preventDefault()
    if (!syncName.trim() || syncBusy) return
    setSyncBusy(true)
    setSyncDone(false)
    window.setTimeout(() => {
      setSyncBusy(false)
      setSyncDone(true)
      setSyncName('')
    }, 900)
  }

  const unread = notices.length > 0

  return (
    <>
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="hidden items-center gap-2 rounded-full bg-plum px-4 py-2 text-sm font-semibold text-abyss shadow-sm ring-1 ring-white/25 transition hover:brightness-105 sm:inline-flex"
          onClick={() => {
            setSyncDone(false)
            setNewSyncOpen(true)
          }}
        >
          <Plus className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
          New sync
        </button>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-void/85 transition hover:bg-plum/35 hover:text-void sm:hidden"
          aria-label="New sync"
          onClick={() => {
            setSyncDone(false)
            setNewSyncOpen(true)
          }}
        >
          <Plus className="h-5 w-5" strokeWidth={2} aria-hidden />
        </button>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-void/85 transition hover:bg-plum/35 hover:text-void"
          aria-label="Help"
          aria-expanded={helpOpen}
          onClick={() => setHelpOpen(true)}
        >
          <CircleHelp className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </button>

        <div ref={notifyRef} className="relative">
          <button
            type="button"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-void/85 transition hover:bg-plum/35 hover:text-void"
            aria-expanded={notifyOpen}
            aria-label={unread ? 'Notifications, unread' : 'Notifications'}
            onClick={() => setNotifyOpen((o) => !o)}
          >
            <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            {unread ? (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-pearl" />
            ) : null}
          </button>
          {notifyOpen ? (
            <div
              role="menu"
              className="glass-card absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl py-1 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-violet/15 px-3 py-2">
                <span className="text-sm font-semibold text-void">Notifications</span>
                {unread ? (
                  <button
                    type="button"
                    className="text-xs font-semibold text-[#A975A9] underline-offset-2 hover:underline"
                    onClick={markAllRead}
                  >
                    Clear all
                  </button>
                ) : null}
              </div>
              <ul className="max-h-64 overflow-y-auto py-1">
                {notices.length === 0 ? (
                  <li className="px-3 py-6 text-center text-sm text-void/60">You&apos;re all caught up.</li>
                ) : (
                  notices.map((n) => (
                    <li key={n.id} className="border-b border-violet/10 last:border-0">
                      <div className="flex gap-2 px-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-void">{n.title}</p>
                          <p className="mt-0.5 text-xs text-pizazz/80">{n.subtitle}</p>
                          <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-[#A975A9]/90">
                            {n.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="shrink-0 self-start rounded-lg px-2 py-1 text-xs font-semibold text-void/70 transition hover:bg-plum/30"
                          onClick={() => dismissNotice(n.id)}
                        >
                          Dismiss
                        </button>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <Modal open={newSyncOpen} onClose={() => setNewSyncOpen(false)} title="Start a new sync">
        {syncDone ? (
          <p className="text-sm leading-relaxed text-pizazz/85">
            Sync job queued successfully. You&apos;ll see it appear in the queue when your backend is connected.
          </p>
        ) : (
          <form onSubmit={submitNewSync} className="space-y-4">
            <div>
              <label htmlFor="sync-name" className="text-sm font-semibold text-void">
                Job name
              </label>
              <input
                id="sync-name"
                value={syncName}
                onChange={(e) => setSyncName(e.target.value)}
                placeholder="e.g. nightly-edge-rollout"
                className="glass-input mt-2 w-full px-3 py-2.5 text-sm text-void placeholder:text-void/40"
                autoComplete="off"
                required
              />
            </div>
            <button
              type="submit"
              disabled={syncBusy}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-full border border-violet/30 bg-white/70 py-3 text-sm font-semibold text-void transition hover:bg-white',
                syncBusy && 'pointer-events-none opacity-70',
              )}
            >
              {syncBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              {syncBusy ? 'Queuing…' : 'Queue sync job'}
            </button>
          </form>
        )}
        {syncDone ? (
          <button
            type="button"
            className="mt-6 w-full rounded-full border border-violet/25 bg-plum/40 py-2.5 text-sm font-semibold text-abyss transition hover:bg-plum/55"
            onClick={() => {
              setSyncDone(false)
              setNewSyncOpen(false)
            }}
          >
            Done
          </button>
        ) : null}
      </Modal>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Console help">
        <div className="space-y-2 text-sm text-pizazz/85">
          <details className="group rounded-xl border border-violet/20 bg-white/50 px-3 py-2 open:bg-white/70">
            <summary className="cursor-pointer font-semibold text-void">Navigation &amp; sidebar</summary>
            <p className="mt-2 leading-relaxed">
              Use the menu icon to show or hide the sidebar. On smaller screens, tap outside the drawer or pick a
              page to close it.
            </p>
          </details>
          <details className="group rounded-xl border border-violet/20 bg-white/50 px-3 py-2 open:bg-white/70">
            <summary className="cursor-pointer font-semibold text-void">Live metrics</summary>
            <p className="mt-2 leading-relaxed">
              Overview charts simulate streaming data for demos. Pause or change the range from the controls above the
              cards. Export downloads a CSV snapshot of the current throughput series.
            </p>
          </details>
          <details className="group rounded-xl border border-violet/20 bg-white/50 px-3 py-2 open:bg-white/70">
            <summary className="cursor-pointer font-semibold text-void">Notifications</summary>
            <p className="mt-2 leading-relaxed">
              Dismiss items individually or clear all. This panel is local to your browser session.
            </p>
          </details>
        </div>
      </Modal>
    </>
  )
}
