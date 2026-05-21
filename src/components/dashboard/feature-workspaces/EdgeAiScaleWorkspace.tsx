import { useState } from 'react'
import { Boxes, ChevronRight, Cpu } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { cn } from '@/lib/cn'

const WAVES = [
  {
    title: 'Wave 1 — Canary',
    detail: '5% traffic to new inference build on warm nodes.',
  },
  {
    title: 'Wave 2 — Regional',
    detail: 'Expand to contiguous edge regions with backoff on saturation.',
  },
  {
    title: 'Wave 3 — Fleet-wide',
    detail: 'Full rollout once error budget recovers.',
  },
]

export function EdgeAiScaleWorkspace({ feature }: { feature: DashboardFeature }) {
  const [wave, setWave] = useState(0)
  const [target, setTarget] = useState(2400)

  const poolA = Math.round(target * 0.58)
  const poolB = target - poolA

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-void">Rollout choreography</h3>
        <p className="mt-1 text-sm text-pizazz/80">{feature.title} — step through staged expansion.</p>
        <ol className="relative mt-6 space-y-0 border-l border-violet/25 pl-6">
          {WAVES.map((w, i) => (
            <li key={w.title} className="relative pb-8 last:pb-0">
              <span
                className={cn(
                  'absolute -left-[25px] top-1 flex h-3 w-3 rounded-full ring-4 ring-pearl',
                  i <= wave ? 'bg-[#722f61]' : 'bg-violet/35',
                )}
                aria-hidden
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-void">{w.title}</p>
                  <p className="mt-1 text-sm text-pizazz/80">{w.detail}</p>
                </div>
                {i === wave ? (
                  <span className="glass-chip w-fit font-semibold text-[#722f61]">Current</span>
                ) : i < wave ? (
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#A975A9]">Done</span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/75 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white disabled:opacity-50"
            disabled={wave >= WAVES.length - 1}
            onClick={() => setWave((w) => Math.min(WAVES.length - 1, w + 1))}
          >
            Advance wave
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            className="rounded-full border border-violet/25 bg-pearl/60 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-pearl"
            onClick={() => setWave(0)}
          >
            Reset plan
          </button>
        </div>
      </section>

      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Fleet target</h3>
            <p className="mt-1 text-sm text-pizazz/80">Slide to mock how replicas split between warm GPU pools.</p>
          </div>
          <span className="font-display text-2xl font-bold tabular-nums text-void">{target.toLocaleString()}</span>
        </div>
        <input
          type="range"
          min={400}
          max={8000}
          step={100}
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          className="mt-6 h-2 w-full cursor-pointer accent-[#722f61]"
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-violet/20 bg-white/55 p-4 ring-1 ring-white/45">
            <div className="flex items-center gap-2 font-semibold text-void">
              <Cpu className="h-5 w-5 text-[#722f61]" aria-hidden />
              Warm pool
            </div>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums text-void">{poolA.toLocaleString()}</p>
            <p className="mt-2 text-xs text-pizazz/75">Keeps embeddings resident for low latency.</p>
          </div>
          <div className="rounded-2xl border border-violet/20 bg-white/55 p-4 ring-1 ring-white/45">
            <div className="flex items-center gap-2 font-semibold text-void">
              <Boxes className="h-5 w-5 text-[#a975a9]" aria-hidden />
              Burst pool
            </div>
            <p className="mt-3 font-display text-3xl font-bold tabular-nums text-void">{poolB.toLocaleString()}</p>
            <p className="mt-2 text-xs text-pizazz/75">Spins containers on-demand for spikes.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
