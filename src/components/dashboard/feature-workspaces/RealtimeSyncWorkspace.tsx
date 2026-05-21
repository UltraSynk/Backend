import { useState } from 'react'
import { GitCompare, Loader2, RefreshCw } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { cn } from '@/lib/cn'

type Pair = { id: string; name: string; lagMs: number; drift: number }

export function RealtimeSyncWorkspace({ feature }: { feature: DashboardFeature }) {
  const [pairs, setPairs] = useState<Pair[]>(() => [
    { id: '1', name: 'Primary ↔ Edge-A', lagMs: 12, drift: 3 },
    { id: '2', name: 'Edge-A ↔ Edge-B', lagMs: 28, drift: 11 },
    { id: '3', name: 'Archive mirror', lagMs: 140, drift: 0 },
  ])
  const [busy, setBusy] = useState(false)
  const [mergeLog, setMergeLog] = useState<string[]>(() => [`${feature.title}: sync lattice warm.`])

  const reconcile = () => {
    setBusy(true)
    window.setTimeout(() => {
      setPairs((p) =>
        p.map((row) => ({
          ...row,
          lagMs: Math.max(4, Math.round(row.lagMs * (0.75 + Math.random() * 0.2))),
          drift: Math.max(0, row.drift - Math.floor(Math.random() * 4)),
        })),
      )
      setMergeLog((l) => [
        `${new Date().toLocaleTimeString()} Reconcile sweep applied — checksums aligned.`,
        ...l.slice(0, 8),
      ])
      setBusy(false)
    }, 1000)
  }

  const injectConflict = () => {
    setPairs((p) =>
      p.map((row, i) => (i === 0 ? { ...row, drift: row.drift + 7 } : row)),
    )
    setMergeLog((l) => [
      `${new Date().toLocaleTimeString()} Simulated divergence on pair 1 — open for inspection.`,
      ...l.slice(0, 8),
    ])
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Replica drift map</h3>
            <p className="mt-1 text-sm text-pizazz/80">Lag and pending conflict units per replica pair.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/75 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white',
                busy && 'pointer-events-none opacity-70',
              )}
              onClick={reconcile}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
              Reconcile all
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-violet/25 bg-pearl/60 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-pearl"
              onClick={injectConflict}
            >
              <GitCompare className="h-4 w-4" aria-hidden />
              Simulate conflict
            </button>
          </div>
        </div>
        <ul className="mt-6 space-y-4">
          {pairs.map((p) => (
            <li
              key={p.id}
              className="rounded-2xl border border-violet/15 bg-white/45 p-4 ring-1 ring-white/40"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-void">{p.name}</span>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#A975A9]">
                  {p.lagMs} ms lag
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs text-pizazz/75">Drift buffer</span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-pearl">
                  <div
                    className="h-full rounded-full bg-plum/70 transition-[width] duration-300"
                    style={{ width: `${Math.min(100, p.drift * 6)}%` }}
                  />
                </div>
                <span className="tabular-nums text-sm font-semibold text-void">{p.drift} u</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="feature-row-card p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-void">Merge ledger</h3>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-pizazz/85">
          {mergeLog.map((line, i) => (
            <li key={`${i}-${line.slice(0, 12)}`} className="marker:text-[#722f61]">
              {line}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
