import type { DashboardFeature } from '@/lib/dashboard-features'
import { AiEventWorkspace } from './AiEventWorkspace'
import { AnalyticsFeatureWorkspace } from './AnalyticsFeatureWorkspace'
import { CoordinationWorkspace } from './CoordinationWorkspace'
import { EdgeAiScaleWorkspace } from './EdgeAiScaleWorkspace'
import { EdgeDataProcessingWorkspace } from './EdgeDataProcessingWorkspace'
import { RealtimeSyncWorkspace } from './RealtimeSyncWorkspace'

/** Same export name so feature pages stay unchanged */
export function FeatureInteractiveWorkspace({ feature }: { feature: DashboardFeature }) {
  switch (feature.slug) {
    case 'edge-data-processing':
      return <EdgeDataProcessingWorkspace feature={feature} />
    case 'real-time-synchronization':
      return <RealtimeSyncWorkspace feature={feature} />
    case 'ai-event-intelligence':
      return <AiEventWorkspace feature={feature} />
    case 'distributed-coordination':
      return <CoordinationWorkspace feature={feature} />
    case 'analytics-dashboard':
      return <AnalyticsFeatureWorkspace feature={feature} />
    case 'scalable-edge-ai':
      return <EdgeAiScaleWorkspace feature={feature} />
    default:
      return <EdgeDataProcessingWorkspace feature={feature} />
  }
}
