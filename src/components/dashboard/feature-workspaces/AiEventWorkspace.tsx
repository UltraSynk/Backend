import { useMemo, useState } from 'react'
import { Brain, Sparkles, X } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { cn } from '@/lib/cn'

type Ev = { id: string; label: string; severity: 'info' | 'warn' | 'crit'; conf: number }

const SEED: Ev[] = [
  { id: 'a1', label: 'Spike in edge temperature correlation', severity: 'warn', conf: 78 },
  { id: 'a2', label: 'Routine classifier passthrough', severity: 'info', conf: 94 },
  { id: 'a3', label: 'Anomaly score crossed soft threshold', severity: 'crit', conf: 61 },
]

export function AiEventWorkspace({ feature }: { feature: DashboardFeature }) {
  const [filter, setFilter] = useState<'all' | 'crit' | 'warn' | 'info'>('all')
  const [events, setEvents] = useState<Ev[]>(SEED)

  const visible = useMemo(() => {
    if (filter === 'all') return events
    return events.filter((e) => e.severity === filter)
  }, [events, filter])

  const ack = (id: string) => setEvents((e) => e.filter((x) => x.id !== id))

  const simulate = () => {
    const pool = [
      { label: 'New cluster embedding drift', severity: 'warn' as const, conf: 72 },
      { label: 'False positive decay — auto resolved', severity: 'info' as const, conf: 89 },
      { label: 'Burst pattern matches training window T-4', severity: 'crit' as const, conf: 55 },
    ]
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setEvents((e) => [
      {
        id: `gen-${Date.now()}`,
        ...pick,
      },
      ...e,
    ])
  }

  const tabs: { id: typeof filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'crit', label: 'Critical' },
    { id: 'warn', label: 'Review' },
    { id: 'info', label: 'Info' },
  ]

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Detection stream</h3>
            <p className="mt-1 text-sm text-pizazz/80">
              {feature.title} — filter and acknowledge without leaving the console.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/75 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white"
            onClick={simulate}
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Simulate detection
          </button>
        </div>
        <div
          className="mt-5 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Event severity filter"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={filter === t.id}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide transition',
                filter === t.id
                  ? 'bg-plum/50 text-abyss shadow-sm ring-1 ring-violet/25'
                  : 'bg-white/50 text-void/70 ring-1 ring-violet/15 hover:bg-plum/20',
              )}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ul className="mt-5 space-y-3">
          {visible.length === 0 ? (
            <li className="rounded-xl border border-dashed border-violet/25 bg-pearl/40 py-10 text-center text-sm text-pizazz/70">
              No events in this filter.
            </li>
          ) : (
            visible.map((e) => (
              <li
                key={e.id}
                className="flex flex-col gap-3 rounded-2xl border border-violet/15 bg-white/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full',
                      e.severity === 'crit' && 'bg-[#722f61]',
                      e.severity === 'warn' && 'bg-[#a975a9]',
                      e.severity === 'info' && 'bg-plum',
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-void">{e.label}</p>
                    <p className="mt-1 text-xs text-pizazz/75">
                      Model confidence{' '}
                      <span className="font-semibold tabular-nums text-[#722f61]">{e.conf}%</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-violet/25 bg-pearl/70 px-3 py-1.5 text-xs font-semibold text-void transition hover:bg-white sm:self-center"
                  onClick={() => ack(e.id)}
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  Acknowledge
                </button>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="feature-row-card flex items-center gap-4 p-5 sm:p-6">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#722F61]/20 bg-plum/35 text-void">
          <Brain className="h-7 w-7" aria-hidden />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-void">Explainability stub</h3>
          <p className="mt-1 text-sm text-pizazz/80">
            Hook your model&apos;s attention or SHAP payloads here. This block is a layout placeholder only.
          </p>
        </div>
      </section>
    </div>
  )
}
