import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Star } from 'lucide-react'
import { OverviewLiveSection } from '@/components/dashboard/OverviewLiveSection'
import { dashboardFeatures } from '@/lib/dashboard-features'
import { isPinnedSlug, togglePinnedSlug } from '@/components/dashboard/pinned-features'
import { BrandProjectName } from '@/components/brand/BrandProjectName'
import { cn } from '@/lib/cn'

function PinToggle({ slug }: { slug: string }) {
  const [pinned, setPinned] = useState(() => isPinnedSlug(slug))

  return (
    <button
      type="button"
      className={cn(
        'glass-chip absolute right-3 top-3 z-[1] p-2 transition hover:bg-plum/25 hover:brightness-105',
        pinned && 'border-[#722f61]/40 bg-plum/35',
      )}
      aria-pressed={pinned}
      aria-label={pinned ? 'Unpin capability' : 'Pin capability'}
      title={pinned ? 'Unpin from quick recall' : 'Pin for quick recall'}
      onPointerDown={(e) => {
        e.preventDefault()
      }}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setPinned(togglePinnedSlug(slug))
      }}
    >
      <Star
        className={cn(
          'h-4 w-4 text-[#722f61] transition-transform',
          pinned && 'scale-110 fill-[#722f61]',
        )}
        strokeWidth={1.75}
        aria-hidden
      />
    </button>
  )
}

export function DashboardOverviewPage() {
  const [chartReload, setChartReload] = useState(0)

  return (
    <div className="space-y-10">
      <header className="glass-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="glass-chip inline-flex text-xs font-semibold uppercase tracking-[0.28em] text-[#A975A9]">
              Overview
            </p>
            <BrandProjectName variant="heading" className="mt-3 sm:text-2xl" />
            <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-pizazz/85 sm:text-base">
              Open any core capability below to manage configuration, view telemetry, and coordinate
              nodes—ready to connect to your backend.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <span className="glass-chip px-4 py-1.5 text-xs font-semibold text-[#722f61]">
              Signals updating
            </span>
            <button
              type="button"
              className="glass-chip inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-void transition hover:brightness-105"
              onClick={() => setChartReload((n) => n + 1)}
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              Refresh metrics
            </button>
            <span className="text-[10px] font-medium uppercase tracking-wider text-pizazz/60">
              Resets simulated series
            </span>
          </div>
        </div>
      </header>

      <OverviewLiveSection reloadToken={chartReload} />

      <section className="glass-card p-5 sm:p-6">
        <h3 className="mb-4 font-display text-lg font-semibold text-void">Core capabilities</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {dashboardFeatures.map((feature) => (
            <div key={feature.slug} className="relative">
              <PinToggle slug={feature.slug} />
              <Link
                to={`/dashboard/${feature.slug}`}
                className="feature-row-card group block p-5 pr-14 no-underline transition hover-lift sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#722F61]/20 bg-pearl/90 text-void">
                    <feature.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-void group-hover:text-abyss">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-pretty text-sm leading-relaxed text-pizazz/80">
                      {feature.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#A975A9]">
                      Open →
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
