import { useEffect, useId, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download, Pause, Play } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Theme-aligned chart colors — matches @theme void / violet / abyss / plum */
const VOID = '#722f61'
const VIOLET = '#a975a9'
const PLUM = '#e1b3e1'
const GRID = 'rgba(169, 117, 169, 0.22)'

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])
  return reduced
}

function useLiveTick(enabled: boolean, ms: number) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!enabled) return
    const id = window.setInterval(() => setTick((t) => t + 1), ms)
    return () => window.clearInterval(id)
  }, [enabled, ms])
  return tick
}

type RangeMode = 'day' | 'week'

type ThroughputPt = {
  label: string
  ingested: number
  processed: number
}

function buildThroughputBase(mode: RangeMode): ThroughputPt[] {
  if (mode === 'week') {
    return Array.from({ length: 28 }, (_, i) => {
      const w = Math.sin((i / 28) * Math.PI * 2) * 0.38 + 1
      const ingested = Math.round(360 + w * 400 + ((i % 6) + 2) * 16)
      const processed = Math.round(ingested * (0.86 + ((i % 5) / 70)))
      return { label: `${i * 6}h`, ingested, processed }
    })
  }
  return Array.from({ length: 24 }, (_, i) => {
    const w = Math.sin((i / 24) * Math.PI * 2) * 0.35 + 1
    const ingested = Math.round(420 + w * 380 + (i % 5) * 18)
    const processed = Math.round(ingested * (0.88 + (i % 7) * 0.02))
    return { label: `${i}:00`, ingested, processed }
  })
}

type HealthPt = { period: string; score: number }

function buildHealthBase(): HealthPt[] {
  return Array.from({ length: 12 }, (_, i) => ({
    period: `P${i + 1}`,
    score: Math.round(86 + Math.sin(i / 2) * 8 + (i % 3) * 2),
  }))
}

function jitterThroughput(prev: ThroughputPt[], seed: number): ThroughputPt[] {
  return prev.map((p, i) => {
    const n = Math.sin(seed * 0.4 + i * 0.5) * 12
    return {
      ...p,
      ingested: Math.max(120, Math.round(p.ingested + n)),
      processed: Math.max(100, Math.round(p.processed + n * 0.85)),
    }
  })
}

function jitterHealth(prev: HealthPt[], seed: number): HealthPt[] {
  return prev.map((p, i) => ({
    ...p,
    score: Math.min(99, Math.max(78, Math.round(p.score + Math.sin(seed * 0.3 + i) * 1.2))),
  }))
}

function exportThroughputCsv(rows: ThroughputPt[]) {
  if (typeof document === 'undefined') return
  const csv = ['time,ingested,processed', ...rows.map((r) => `${r.label},${r.ingested},${r.processed}`)].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `throughput-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function cnDelta(positive?: boolean) {
  return positive
    ? 'mt-1 text-xs font-semibold text-[#722f61]'
    : 'mt-1 text-xs font-semibold text-pizazz/80'
}

const KPI_META = [
  { label: 'Edge events / min', delta: '+6.3%', positive: true },
  { label: 'Active nodes', delta: '+4', positive: true },
  { label: 'Sync jobs', delta: '+11.2%', positive: true },
  { label: 'Avg. latency', delta: '−3ms', positive: true },
] as const

type KpiViz =
  | {
      kind: 'stream'
      series: { idx: number; in: number; out: number }[]
    }
  | {
      kind: 'fleet'
      nodeCount: number
    }
  | {
      kind: 'pipeline'
      queued: number
      running: number
      draining: number
    }
  | {
      kind: 'latency'
      ms: number
      trend: { t: number; v: number }[]
    }

type OverviewKpiCard = {
  label: string
  value: string
  delta: string
  positive?: boolean
  caption: string
  viz: KpiViz
}

function KpiStreamMini({ series }: { series: { idx: number; in: number; out: number }[] }) {
  const uid = useId().replace(/:/g, '')
  const gIn = `kpiStreamIn-${uid}`
  const gOut = `kpiStreamOut-${uid}`
  return (
    <div className="h-[4.5rem] w-full min-w-0 pt-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gIn} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={VIOLET} stopOpacity={0.45} />
              <stop offset="95%" stopColor={VIOLET} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={gOut} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={VOID} stopOpacity={0.38} />
              <stop offset="95%" stopColor={VOID} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="in" stroke={VIOLET} strokeWidth={1.5} fill={`url(#${gIn})`} dot={false} isAnimationActive={false} />
          <Area type="monotone" dataKey="out" stroke={VOID} strokeWidth={1.5} fill={`url(#${gOut})`} dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function KpiFleetGrid({ nodeCount, shuffleKey }: { nodeCount: number; shuffleKey: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const cols = 10
  const rows = 5
  const total = cols * rows
  const lit = Math.min(total, Math.max(4, Math.round((nodeCount / 180) * total)))
  const order = useMemo(() => {
    const ix = [...Array(total).keys()]
    let seed = nodeCount * 1103515245 + shuffleKey * 48271 + 12345
    for (let i = ix.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) >>> 0
      const j = seed % (i + 1)
      const tmp = ix[i]!
      ix[i] = ix[j]!
      ix[j] = tmp
    }
    return new Set(ix.slice(0, lit))
  }, [nodeCount, shuffleKey, lit, total])

  return (
    <div
      className="grid w-full max-w-[14rem] gap-1.5"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }, (_, i) => {
        const on = order.has(i)
        return (
          <button
            key={i}
            type="button"
            className={cn(
              'aspect-square max-h-2.5 rounded-sm transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#722f61]/70',
              on
                ? 'bg-gradient-to-br from-[#722f61] to-[#a975a9] shadow-sm ring-1 ring-white/50'
                : 'bg-violet/15 ring-1 ring-violet/15',
              hover === i && on && 'brightness-110 ring-2 ring-[#722f61]/40',
            )}
            aria-label={on ? `Active node slot ${i + 1}` : `Standby slot ${i + 1}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        )
      })}
    </div>
  )
}

function KpiPipelineStrip({ queued, running, draining }: { queued: number; running: number; draining: number }) {
  const full = Math.max(queued + running + draining, 1)
  const qPct = (queued / full) * 100
  const rPct = (running / full) * 100
  const dPct = (draining / full) * 100
  return (
    <div className="w-full space-y-2">
      <div className="flex h-8 w-full overflow-hidden rounded-full ring-1 ring-violet/25">
        <div
          className="flex items-center justify-center bg-plum/55 text-[10px] font-bold uppercase tracking-wide text-abyss"
          style={{ width: `${qPct}%` }}
          title="Queued"
        >
          {qPct > 12 ? 'Q' : ''}
        </div>
        <div
          className="flex items-center justify-center bg-[#722f61] text-[10px] font-bold uppercase tracking-wide text-pearl"
          style={{ width: `${rPct}%` }}
          title="Running"
        >
          {rPct > 12 ? 'Run' : ''}
        </div>
        <div
          className="flex items-center justify-center bg-[#a975a9]/85 text-[10px] font-bold uppercase tracking-wide text-white"
          style={{ width: `${dPct}%` }}
          title="Draining"
        >
          {dPct > 12 ? 'Done' : ''}
        </div>
      </div>
      <p className="text-[11px] text-pizazz/75">
        <span className="font-semibold text-void">{queued}%</span> queued ·{' '}
        <span className="font-semibold text-void">{running}%</span> running ·{' '}
        <span className="font-semibold text-void">{draining}%</span> draining
      </p>
    </div>
  )
}

function KpiLatencyPanel({ ms, trend }: { ms: number; trend: { t: number; v: number }[] }) {
  const uid = useId().replace(/:/g, '')
  const gradArc = `kpiGaugeGrad-${uid}`
  const gradTrend = `kpiLatTrend-${uid}`
  const cap = 90
  const frac = Math.min(1, ms / cap)
  const r = 40
  const arcLen = Math.PI * r
  const dashFilled = frac * arcLen
  const cx = 50
  const cy = 46
  const needleLen = r - 10
  const angle = Math.PI * (1 - frac)
  const nx = cx + Math.cos(angle) * needleLen
  const ny = cy - Math.sin(angle) * needleLen
  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end sm:gap-4">
      <div className="relative mx-auto shrink-0 sm:mx-0" style={{ width: 116, height: 72 }}>
        <svg viewBox="0 0 100 54" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id={gradArc} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={PLUM} />
              <stop offset="100%" stopColor={VOID} />
            </linearGradient>
          </defs>
          <path d="M 10 46 A 40 40 0 0 1 90 46" fill="none" stroke={GRID} strokeWidth={6} strokeLinecap="round" />
          <path
            d="M 10 46 A 40 40 0 0 1 90 46"
            fill="none"
            stroke={`url(#${gradArc})`}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={`${dashFilled} ${arcLen}`}
            style={{ transition: 'stroke-dasharray 0.45s ease-out' }}
          />
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={VOID} strokeWidth={2} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={4} fill={VOID} stroke={PLUM} strokeWidth={1.5} />
        </svg>
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-pizazz/70">
          Target ≤{cap}ms
        </span>
      </div>
      <div className="min-h-[3.25rem] min-w-0 flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={52}>
          <AreaChart data={trend} margin={{ top: 2, left: -18, right: -2, bottom: 0 }}>
            <defs>
              <linearGradient id={gradTrend} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={VOID} stopOpacity={0.25} />
                <stop offset="100%" stopColor={VOID} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={VOID}
              strokeWidth={1.5}
              fill={`url(#${gradTrend})`}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function KpiVizMount({ viz, liveTick }: { viz: KpiViz; liveTick: number }) {
  switch (viz.kind) {
    case 'stream':
      return <KpiStreamMini series={viz.series} />
    case 'fleet':
      return <KpiFleetGrid nodeCount={viz.nodeCount} shuffleKey={liveTick} />
    case 'pipeline':
      return <KpiPipelineStrip queued={viz.queued} running={viz.running} draining={viz.draining} />
    case 'latency':
      return <KpiLatencyPanel ms={viz.ms} trend={viz.trend} />
    default:
      return null
  }
}

export type OverviewLiveSectionProps = {
  reloadToken?: number
}

export function OverviewLiveSection({ reloadToken = 0 }: OverviewLiveSectionProps) {
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const [rangeMode, setRangeMode] = useState<RangeMode>('day')

  const tickEnabled = !reduced && !paused
  const tick = useLiveTick(tickEnabled, 3500)

  const [throughput, setThroughput] = useState<ThroughputPt[]>(() => buildThroughputBase('day'))
  const [health, setHealth] = useState<HealthPt[]>(() => buildHealthBase())

  useEffect(() => {
    setThroughput(buildThroughputBase(rangeMode))
    setHealth(buildHealthBase())
  }, [rangeMode, reloadToken])

  useEffect(() => {
    if (!tickEnabled) return
    setThroughput((prev) => jitterThroughput(prev.length ? prev : buildThroughputBase(rangeMode), tick))
  }, [tickEnabled, tick, rangeMode])

  useEffect(() => {
    if (!tickEnabled || tick % 2 !== 0) return
    setHealth((prev) => jitterHealth(prev.length ? prev : buildHealthBase(), tick))
  }, [tickEnabled, tick])

  const overviewKpis = useMemo((): OverviewKpiCard[] => {
    const t = throughput.at(-1)
    const stream = throughput.slice(-20).map((p, i) => ({
      idx: i,
      in: p.ingested,
      out: p.processed,
    }))
    const nodeCount = throughput.length === 0 ? 0 : 148 + ((tick % 9) + 7) % 12
    const jobsNum = throughput.length === 0 ? 0 : 980 + tick * 11 + (tick % 4) * 3
    const latencyMs = throughput.length === 0 ? 32 : 32 + ((tick % 5) + 3) % 8

    let q = 10 + ((jobsNum + tick * 43) % 97) % 52
    let r = 15 + ((jobsNum * 3 + tick) % 89) % 48
    let d = Math.max(6, 100 - q - r)
    const sSum = q + r + d
    q = Math.round((q / sSum) * 100)
    r = Math.round((r / sSum) * 100)
    d = Math.max(0, 100 - q - r)

    const latencyTrend = throughput.slice(-16).map((p, idx) => ({
      t: idx,
      v: latencyMs + Math.round(Math.sin(idx * 0.7 + tick * 0.2) * 5 + ((p.ingested % 37) % 11) - 5),
    }))

    const baseVals = [
      t ? `${((t.ingested + t.processed) * 18).toLocaleString()}` : '—',
      String(nodeCount),
      String(jobsNum),
      `${latencyMs}ms`,
    ]

    const captions = [
      'Ingest vs processor envelope on the recent window.',
      'Hover slots — lit tiles approximate active quorum coverage.',
      'Simulated backlog mix from scheduler pressure curves.',
      'Gauge vs rolling latency trend.',
    ]

    const vizzes: KpiViz[] = [
      { kind: 'stream', series: stream },
      { kind: 'fleet', nodeCount },
      { kind: 'pipeline', queued: q, running: r, draining: d },
      { kind: 'latency', ms: latencyMs, trend: latencyTrend },
    ]

    return KPI_META.map((meta, i) => ({
      label: meta.label,
      value: baseVals[i] ?? '—',
      delta: meta.delta,
      positive: meta.positive,
      caption: captions[i]!,
      viz: vizzes[i]!,
    }))
  }, [throughput, tick])

  const throughputSummary = useMemo(() => {
    if (throughput.length === 0) return null
    const vals = throughput.flatMap((p) => [p.ingested, p.processed])
    const last = throughput[throughput.length - 1]!
    return {
      peak: Math.max(...vals),
      trough: Math.min(...vals),
      lastIn: last.ingested,
      lastOut: last.processed,
      gap: Math.max(0, last.ingested - last.processed),
    }
  }, [throughput])

  const regionalLoad = useMemo(() => {
    const total = throughput.reduce((acc, p) => acc + p.ingested + p.processed, 0)
    const weights = [
      ['Americas', 0.33],
      ['EMEA', 0.26],
      ['APAC', 0.24],
      ['Edge POPs', 0.17],
    ] as const
    return weights.map(([region, w]) => ({
      region,
      load: Math.round(180 + total * w * 0.045 + (tick % 4) * 14),
    }))
  }, [throughput, tick])

  const chartAnim = reduced ? false : { duration: 700 }

  const tickStyle = useMemo(() => ({ fill: VIOLET, fontSize: 11 }), [])
  const tooltipShell = useMemo(
    () => ({
      borderRadius: 12,
      border: '1px solid rgba(169, 117, 169, 0.35)',
      backgroundColor: 'rgba(252, 248, 250, 0.98)',
      boxShadow: '0 14px 48px rgba(114, 47, 97, 0.1)',
      padding: '12px 14px',
    }),
    [],
  )

  return (
    <div className="min-w-0 space-y-8">
      <div className="glass-toolbar flex flex-wrap items-center gap-2 p-2 sm:gap-3 sm:p-3">
        <button
          type="button"
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm',
            paused
              ? 'bg-plum/45 text-abyss ring-1 ring-white/35'
              : 'bg-white/65 text-void ring-1 ring-violet/25 hover:bg-white',
          )}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
          {paused ? 'Resume updates' : 'Pause updates'}
        </button>
        <div className="flex rounded-full border border-violet/25 bg-white/60 p-0.5 shadow-sm">
          <button
            type="button"
            className={cn(
              'rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm',
              rangeMode === 'day' ? 'bg-plum/50 text-abyss shadow-sm' : 'text-void/70 hover:bg-plum/20',
            )}
            aria-pressed={rangeMode === 'day'}
            onClick={() => setRangeMode('day')}
          >
            24h
          </button>
          <button
            type="button"
            className={cn(
              'rounded-full px-3 py-2 text-xs font-semibold transition sm:text-sm',
              rangeMode === 'week' ? 'bg-plum/50 text-abyss shadow-sm' : 'text-void/70 hover:bg-plum/20',
            )}
            aria-pressed={rangeMode === 'week'}
            onClick={() => setRangeMode('week')}
          >
            7d
          </button>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full bg-white/65 px-3 py-2 text-xs font-semibold text-void ring-1 ring-violet/25 transition hover:bg-white sm:text-sm"
          onClick={() => exportThroughputCsv(throughput)}
        >
          <Download className="h-4 w-4" aria-hidden />
          Export CSV
        </button>
        <span className="hidden text-xs text-void/60 sm:inline sm:ml-auto">
          Hover chart points for precise values · data is simulated in-browser
        </span>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {overviewKpis.map((tile) => (
          <article
            key={tile.label}
            className="feature-row-card flex min-h-[11rem] min-w-0 flex-col gap-3 p-4 sm:min-h-[10.5rem] sm:flex-row sm:items-stretch sm:gap-4 sm:p-5"
          >
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-pizazz/70">{tile.label}</p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-void sm:text-3xl">{tile.value}</p>
                <p className={cnDelta(tile.positive)}>{tile.delta}</p>
              </div>
              <p className="text-[11px] leading-snug text-pizazz/65">{tile.caption}</p>
            </div>
            <div className="flex min-h-[4.5rem] min-w-0 flex-1 flex-col justify-center sm:max-w-[52%]">
              <KpiVizMount viz={tile.viz} liveTick={tick} />
            </div>
          </article>
        ))}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        {/* Primary time series */}
        <section className="feature-row-card overflow-hidden p-5 sm:p-6 lg:col-span-7">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-violet/10 pb-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 gap-y-2">
                <h3 className="font-display text-xl font-semibold tracking-tight text-void">Throughput</h3>
                {!reduced && !paused ? (
                  <span className="rounded-full bg-plum/45 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-abyss ring-1 ring-violet/25">
                    Live
                  </span>
                ) : null}
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-pizazz/80">
                Comparable envelopes for ingest and downstream processing ({rangeMode === 'day' ? '24 hourly samples' : '28 six-hour buckets'}).
              </p>
              {throughputSummary ? (
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] sm:flex sm:flex-wrap sm:gap-x-8">
                  <div className="min-w-[7rem]">
                    <dt className="uppercase tracking-wide text-pizazz/65">Peak</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-void">
                      {throughputSummary.peak.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-[7rem]">
                    <dt className="uppercase tracking-wide text-pizazz/65">Floor</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-void">
                      {throughputSummary.trough.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-[10rem]">
                    <dt className="uppercase tracking-wide text-pizazz/65">Latest · in / out</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-void">
                      {throughputSummary.lastIn.toLocaleString()}
                      {' → '}
                      {throughputSummary.lastOut.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-[7rem]">
                    <dt className="uppercase tracking-wide text-pizazz/65">Outstanding Δ</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#722f61]">
                      {throughputSummary.gap.toLocaleString()} ev
                    </dd>
                  </div>
                </dl>
              ) : null}
            </div>
          </header>
          <div className="mt-5 rounded-xl bg-gradient-to-b from-white/80 to-pearl/30 px-1 pt-4 pb-3 ring-1 ring-violet/[0.12] sm:px-3">
            <div className="h-[308px] w-full min-w-0 cursor-crosshair touch-pan-y">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={throughput}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                  syncId="ov-sync"
                >
                  <defs>
                    <linearGradient id="overviewFillIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={VIOLET} stopOpacity={0.38} />
                      <stop offset="92%" stopColor={VIOLET} stopOpacity={0.03} />
                    </linearGradient>
                    <linearGradient id="overviewFillOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={VOID} stopOpacity={0.32} />
                      <stop offset="92%" stopColor={VOID} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={GRID} strokeDasharray="3 6" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={tickStyle}
                    tickLine={{ stroke: GRID }}
                    axisLine={{ stroke: GRID }}
                    interval={rangeMode === 'week' ? 4 : 2}
                    minTickGap={10}
                  />
                  <YAxis
                    tick={tickStyle}
                    tickFormatter={(v) => `${Number(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                    tickLine={false}
                    axisLine={{ stroke: GRID }}
                    width={44}
                  />
                  <Tooltip
                    animationDuration={reduced ? 0 : undefined}
                    contentStyle={tooltipShell}
                    labelStyle={{ color: VOID, fontWeight: 700, marginBottom: 6 }}
                    formatter={(value, name) => [
                      `${Number(value ?? 0).toLocaleString()} ev`,
                      name === 'ingested'
                        ? 'Ingested'
                        : name === 'processed'
                          ? 'Processed'
                          : String(name ?? ''),
                    ]}
                    cursor={{ stroke: `${VOID}33`, strokeWidth: 1 }}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    wrapperStyle={{ fontSize: 12, fontWeight: 600, paddingBottom: 4 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ingested"
                    name="Ingested"
                    stroke={VIOLET}
                    strokeWidth={2}
                    fill="url(#overviewFillIn)"
                    fillOpacity={1}
                    activeDot={{ r: 6, stroke: PLUM, strokeWidth: 2, fill: VOID }}
                    isAnimationActive={!reduced}
                    animationDuration={chartAnim ? chartAnim.duration : 0}
                  />
                  <Area
                    type="monotone"
                    dataKey="processed"
                    name="Processed"
                    stroke={VOID}
                    strokeWidth={2}
                    fill="url(#overviewFillOut)"
                    fillOpacity={1}
                    activeDot={{ r: 6, stroke: VIOLET, strokeWidth: 2, fill: PLUM }}
                    isAnimationActive={!reduced}
                    animationDuration={chartAnim ? chartAnim.duration + 150 : 0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Health with SLO */}
        <section className="feature-row-card overflow-hidden p-5 sm:p-6 lg:col-span-5">
          <header className="border-b border-violet/10 pb-4">
            <h3 className="font-display text-xl font-semibold tracking-tight text-void">Fleet health score</h3>
            <p className="mt-2 text-sm leading-relaxed text-pizazz/80">
              Rolling percentile with an illustrative 90% SLO corridor (demo thresholds only).
            </p>
          </header>
          <div className="mt-5 rounded-xl bg-gradient-to-b from-white/80 to-pearl/30 px-1 pt-4 pb-3 ring-1 ring-violet/[0.12] sm:px-3">
            <div className="h-[308px] w-full min-w-0 cursor-crosshair touch-pan-y">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={health}
                  margin={{ top: 10, right: 8, left: -4, bottom: 4 }}
                  syncId="ov-sync"
                >
                  <defs>
                    <linearGradient id="overviewHealthFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={VOID} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={VOID} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={GRID} strokeDasharray="3 6" vertical={false} />
                  <ReferenceArea y1={90} y2={100} strokeOpacity={0} fill={PLUM} fillOpacity={0.1} />
                  <ReferenceLine
                    y={90}
                    stroke={VIOLET}
                    strokeDasharray="5 5"
                    strokeWidth={1}
                    label={{
                      position: 'insideTopRight',
                      value: 'SLO · 90%',
                      fill: VIOLET,
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  />
                  <XAxis
                    dataKey="period"
                    tick={tickStyle}
                    tickLine={{ stroke: GRID }}
                    axisLine={{ stroke: GRID }}
                  />
                  <YAxis
                    domain={[72, 100]}
                    tick={tickStyle}
                    tickFormatter={(v) => `${v}%`}
                    tickLine={false}
                    axisLine={{ stroke: GRID }}
                    width={40}
                  />
                  <Tooltip
                    animationDuration={reduced ? 0 : undefined}
                    contentStyle={tooltipShell}
                    labelStyle={{ color: VOID, fontWeight: 700 }}
                    formatter={(value) => [`${Number(value ?? 0).toFixed(1)}%`, 'Aggregate health']}
                    cursor={{ stroke: `${VOID}33`, strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Health"
                    stroke={VOID}
                    strokeWidth={2.25}
                    fill="url(#overviewHealthFill)"
                    dot={{ r: 4, strokeWidth: 2, stroke: VIOLET, fill: PLUM }}
                    activeDot={{ r: 7, stroke: PLUM, strokeWidth: 2, fill: VOID }}
                    isAnimationActive={!reduced}
                    animationDuration={chartAnim ? chartAnim.duration : 0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Distribution */}
        <section className="feature-row-card p-5 sm:p-6 lg:col-span-12">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-violet/10 pb-4">
            <div>
              <h3 className="font-display text-xl font-semibold tracking-tight text-void">
                Synthetic regional mix
              </h3>
              <p className="mt-2 max-w-2xl text-sm text-pizazz/80">
                Share-weight proxy derived from throughput totals — resets when metrics refresh. Use CSV export above for underlying series detail.
              </p>
            </div>
          </header>
          <div className="glass-toolbar mt-6 rounded-xl px-2 py-4 sm:px-4">
            <div className="h-[236px] w-full min-w-0 cursor-crosshair">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={regionalLoad}
                  margin={{ top: 6, right: 28, left: 4, bottom: 6 }}
                >
                  <defs>
                    <linearGradient id="ovBarGradA" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={VOID} stopOpacity={0.92} />
                      <stop offset="100%" stopColor={VIOLET} stopOpacity={0.75} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={GRID} strokeDasharray="3 6" horizontal />
                  <XAxis type="number" tick={tickStyle} axisLine={{ stroke: GRID }} />
                  <YAxis
                    type="category"
                    dataKey="region"
                    tick={tickStyle}
                    axisLine={{ stroke: GRID }}
                    width={100}
                  />
                  <Tooltip
                    animationDuration={reduced ? 0 : undefined}
                    contentStyle={tooltipShell}
                    formatter={(value) => [`${Number(value ?? 0).toLocaleString()} u`, 'Modeled allocation']}
                    cursor={{ fill: `${PLUM}22` }}
                  />
                  <Bar
                    dataKey="load"
                    name="allocation"
                    fill="url(#ovBarGradA)"
                    radius={[0, 10, 10, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
