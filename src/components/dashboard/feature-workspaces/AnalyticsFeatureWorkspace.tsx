import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, Shuffle } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { CHART_GRID, CHART_VOID, CHART_VIOLET } from './tokens'

export function AnalyticsFeatureWorkspace({ feature }: { feature: DashboardFeature }) {
  const [windowKey, setWindowKey] = useState(0)

  const data = useMemo(() => {
    const routes = ['Ingest', 'Sync', 'AI path', 'Export', 'Control']
    return routes.map((name) => ({
      name,
      events: Math.round(120 + Math.random() * 380 + windowKey * 7),
      errors: Math.round(2 + Math.random() * 18),
    }))
  }, [windowKey])

  const shuffle = () => setWindowKey((k) => k + 1)

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Route traffic mix</h3>
            <p className="mt-1 text-sm text-pizazz/80">
              {feature.title} — horizontal snapshot (simulated KPIs reshuffle below).
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/75 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white"
            onClick={shuffle}
          >
            <Shuffle className="h-4 w-4" aria-hidden />
            Resample window
          </button>
        </div>
        <div className="mt-8 h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={data} margin={{ left: 4, right: 16 }}>
              <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 6" horizontal={false} />
              <XAxis type="number" tick={{ fill: CHART_VIOLET, fontSize: 11 }} axisLine={{ stroke: CHART_GRID }} />
              <YAxis type="category" dataKey="name" width={88} tick={{ fill: CHART_VOID, fontSize: 12 }} axisLine={{ stroke: CHART_GRID }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid rgba(169, 117, 169, 0.35)',
                  backgroundColor: 'rgba(241, 229, 229, 0.96)',
                }}
                formatter={(value, name) => [
                  `${Number(value ?? 0).toLocaleString()}`,
                  String(name ?? '') === 'events' ? 'Events' : 'Errors',
                ]}
              />
              <Bar dataKey="events" name="events" fill={CHART_VIOLET} radius={[0, 6, 6, 0]} maxBarSize={22} />
              <Bar dataKey="errors" name="errors" fill={CHART_VOID} radius={[0, 6, 6, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-6 flex flex-wrap gap-6 text-sm text-pizazz/80">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#a975a9]" aria-hidden />
            Events routed
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#722f61]" aria-hidden />
            Error-ish outcomes
          </span>
          <span className="inline-flex items-center gap-2 text-[#722f61]">
            <BarChart3 className="h-4 w-4" aria-hidden />
            Distinct from overview line charts — bar mix only here.
          </span>
        </div>
      </section>
    </div>
  )
}
