import { useState } from 'react'
import { Database, Play, Zap } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { cn } from '@/lib/cn'

export function EdgeDataProcessingWorkspace({ feature }: { feature: DashboardFeature }) {
  const [stages, setStages] = useState([
    { name: 'Ingress buffer', pct: 62 },
    { name: 'Normalize & parse', pct: 41 },
    { name: 'Route to shard', pct: 88 },
  ])
  const [backpressure, setBackpressure] = useState(42)
  const [log, setLog] = useState<string[]>(() => [
    `${new Date().toLocaleTimeString()} Local processing pipeline idle (demo).`,
  ])

  const processBatch = () => {
    setStages((s) =>
      s.map((row) => ({
        ...row,
        pct: Math.min(99, Math.round(row.pct + (Math.random() * 24 - 8))),
      })),
    )
    setLog((l) => [
      `${new Date().toLocaleTimeString()} Batch committed — ${feature.title} throughput tick.`,
      ...l.slice(0, 10),
    ])
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-void">Pipeline stages</h3>
        <p className="mt-1 text-sm text-pizazz/80">Relative load per stage — interactive demo only.</p>
        <ul className="mt-5 space-y-4">
          {stages.map((s) => (
            <li key={s.name}>
              <div className="flex justify-between text-sm font-medium text-void">
                <span>{s.name}</span>
                <span className="tabular-nums text-[#A975A9]">{s.pct}%</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-pearl ring-1 ring-violet/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#722f61] to-[#a975a9] transition-[width] duration-500 ease-out"
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/70 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white"
            onClick={processBatch}
          >
            <Play className="h-4 w-4" aria-hidden />
            Run processing batch
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-violet/25 bg-pearl/60 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-pearl"
            onClick={() =>
              setLog((l) => [
                `${new Date().toLocaleTimeString()} Dedup window compacted (edge cache).`,
                ...l.slice(0, 10),
              ])
            }
          >
            <Database className="h-4 w-4" aria-hidden />
            Compact edge buffer
          </button>
        </div>
      </section>

      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Backpressure curve</h3>
            <p className="mt-1 text-sm text-pizazz/80">Drag to simulate operator throttle at the edge.</p>
          </div>
          <span className="glass-chip text-sm font-semibold tabular-nums text-[#722f61]">{backpressure}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={backpressure}
          onChange={(e) => setBackpressure(Number(e.target.value))}
          className="mt-6 h-2 w-full cursor-pointer accent-[#722f61]"
        />
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-pizazz/75">
          <span className={cn('inline-flex items-center gap-1', backpressure > 75 && 'font-semibold text-void')}>
            <Zap className="h-3.5 w-3.5" aria-hidden />
            Higher values slow upstream producers in this sandbox.
          </span>
        </div>
      </section>

      <section className="feature-row-card p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-void">Ingress log</h3>
        <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto font-mono text-xs text-void/90">
          {log.map((line, i) => (
            <li key={`${i}-${line.slice(-6)}`} className="rounded-lg bg-white/50 px-3 py-2 ring-1 ring-violet/10">
              {line}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
