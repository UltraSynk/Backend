import { useState } from 'react'
import { Radio, Send } from 'lucide-react'
import type { DashboardFeature } from '@/lib/dashboard-features'
import { cn } from '@/lib/cn'

type Node = { id: string; label: string; role: string; healthy: boolean; load: number }

export function CoordinationWorkspace({ feature }: { feature: DashboardFeature }) {
  const [nodes, setNodes] = useState<Node[]>(() => [
    { id: 'n1', label: 'Gateway North', role: 'Ingress', healthy: true, load: 38 },
    { id: 'n2', label: 'Router Core', role: 'Mesh', healthy: true, load: 72 },
    { id: 'n3', label: 'Edge South', role: 'Egress', healthy: false, load: 55 },
    { id: 'n4', label: 'Broker East', role: 'Queue', healthy: true, load: 29 },
    { id: 'n5', label: 'Failover', role: 'Standby', healthy: true, load: 8 },
    { id: 'n6', label: 'Observability', role: 'Trace', healthy: true, load: 44 },
  ])
  const [fanout, setFanout] = useState<string | null>(null)

  const broadcast = () => {
    setFanout('Routing table v…')
    window.setTimeout(() => {
      setNodes((n) =>
        n.map((x) => ({
          ...x,
          load: Math.min(95, Math.max(10, Math.round(x.load + (Math.random() * 24 - 12)))),
          healthy: x.id === 'n3' ? Math.random() > 0.3 : x.healthy,
        })),
      )
      setFanout(null)
    }, 800)
  }

  const ping = (id: string) => {
    setNodes((n) =>
      n.map((x) =>
        x.id === id ? { ...x, healthy: true, load: Math.min(92, x.load + 6) } : x,
      ),
    )
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="feature-row-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-void">Mesh heartbeat</h3>
            <p className="mt-1 text-sm text-pizazz/80">{feature.title} — tap a tile to poke a node.</p>
          </div>
          <button
            type="button"
            disabled={fanout !== null}
            className={cn(
              'inline-flex items-center gap-2 rounded-full border border-violet/30 bg-white/75 px-4 py-2.5 text-sm font-semibold text-void transition hover:bg-white',
              fanout && 'opacity-70',
            )}
            onClick={broadcast}
          >
            <Send className="h-4 w-4" aria-hidden />
            {fanout ?? 'Fan-out routing pulse'}
          </button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => ping(n.id)}
              className={cn(
                'rounded-2xl border p-4 text-left transition hover:brightness-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#722f61]/70',
                n.healthy
                  ? 'border-violet/20 bg-white/55 shadow-sm ring-1 ring-white/50'
                  : 'border-[#722f61]/35 bg-pearl ring-2 ring-[#722f61]/25',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-void">{n.label}</span>
                <Radio
                  className={cn('h-5 w-5 shrink-0', n.healthy ? 'text-[#722f61]' : 'text-[#a975a9]')}
                  aria-hidden
                />
              </div>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-[#A975A9]">{n.role}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-pearl">
                <div className="h-full rounded-full bg-gradient-to-r from-violet to-plum" style={{ width: `${n.load}%` }} />
              </div>
              <p className="mt-2 text-xs text-pizazz/75">
                Estimated channel load{' '}
                <span className="font-semibold tabular-nums text-void">{n.load}%</span>
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
