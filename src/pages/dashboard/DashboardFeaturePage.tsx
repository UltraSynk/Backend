import { Navigate, useParams } from 'react-router-dom'
import { dashboardFeatures } from '@/lib/dashboard-features'
import { FeatureInteractiveWorkspace } from '@/components/dashboard/FeatureInteractiveWorkspace'

export function DashboardFeaturePage() {
  const { slug } = useParams<{ slug: string }>()
  const feature = dashboardFeatures.find((f) => f.slug === slug)

  if (!feature) {
    return <Navigate to="/dashboard" replace />
  }

  const Icon = feature.icon

  return (
    <article className="min-w-0 space-y-6 sm:space-y-8">
      <header className="glass-card flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#722F61]/20 bg-pearl/90 text-void">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="glass-chip inline-flex w-fit text-xs font-semibold uppercase tracking-[0.28em] text-[#A975A9]">
              Core capability
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-void sm:text-3xl">
              {feature.title}
            </h2>
          </div>
        </div>
      </header>
      <p className="max-w-2xl text-pretty px-1 text-sm leading-relaxed text-pizazz/85 sm:text-base">
        {feature.description}
      </p>

      <FeatureInteractiveWorkspace feature={feature} />
    </article>
  )
}
