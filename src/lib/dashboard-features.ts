import {
  BarChart3,
  Boxes,
  Brain,
  Cpu,
  LayoutDashboard,
  Network,
  RefreshCw,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type DashboardFeature = {
  slug: string
  title: string
  description: string
  icon: LucideIcon
}

/** Mirrors marketing “Core capabilities” on the homepage. */
export const dashboardFeatures: DashboardFeature[] = [
  {
    slug: 'edge-data-processing',
    title: 'Edge data processing',
    description:
      'Analyze and act on data at the source—reducing round-trips to centralized cloud systems.',
    icon: Cpu,
  },
  {
    slug: 'real-time-synchronization',
    title: 'Real-time synchronization',
    description:
      'Keep distributed nodes aligned with a live sync engine built for consistency under load.',
    icon: RefreshCw,
  },
  {
    slug: 'ai-event-intelligence',
    title: 'AI event intelligence',
    description:
      'Detect patterns and anomalies at the edge and trigger instant, automated responses.',
    icon: Brain,
  },
  {
    slug: 'distributed-coordination',
    title: 'Distributed coordination',
    description:
      'Orchestrate communication between devices and services with optimized edge routing.',
    icon: Network,
  },
  {
    slug: 'analytics-dashboard',
    title: 'Analytics dashboard',
    description:
      'Visualize edge activity, sync flow, and system health in one real-time command center.',
    icon: BarChart3,
  },
  {
    slug: 'scalable-edge-ai',
    title: 'Scalable edge AI',
    description:
      'Deploy AI inference across thousands of nodes with architecture that grows with demand.',
    icon: Boxes,
  },
]

export type SidebarLink = {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export const dashboardSidebarLinks: SidebarLink[] = [
  {
    to: '/dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
    end: true,
  },
  ...dashboardFeatures.map((f) => ({
    to: `/dashboard/${f.slug}`,
    label: f.title,
    icon: f.icon,
  })),
]
