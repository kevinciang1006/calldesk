import React, { useMemo } from 'react'
import {
  Activity, PhoneIncoming, PhoneMissed, PhoneForwarded, Voicemail,
  AlertCircle, CheckCircle, LogIn, WifiOff, Wifi, Clock,
} from 'lucide-react'
import { useRecentActivity } from '../hooks/useRecentActivity'
import Topbar from '../components/layout/Topbar'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import { formatRelativeTime } from '../lib/utils'
import type { ActivityEvent, ActivityEventType, ActivitySeverity } from '../types/activity'

// ─── Static lookup maps (hoisted — never recreated per render) ────────────────

const SEVERITY_STYLES: Record<ActivitySeverity, { bg: string; color: string }> = {
  info:    { bg: '#1A1E30', color: '#6E8FFF' },
  warning: { bg: '#261E0E', color: '#E8A03A' },
  error:   { bg: '#2A1212', color: '#FF5C5C' },
  success: { bg: '#0D2E1E', color: '#2DCB8A' },
}

type EventIconComponent = React.ComponentType<{ size?: number }>

const EVENT_ICONS: Record<ActivityEventType, EventIconComponent> = {
  call_answered:     PhoneIncoming,
  call_missed:       PhoneMissed,
  call_transferred:  PhoneForwarded,
  voicemail_left:    Voicemail,
  crm_sync_failed:   AlertCircle,
  crm_sync_recovered: CheckCircle,
  user_login:        LogIn,
  device_offline:    WifiOff,
  device_online:     Wifi,
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  value: string | number
  color?: string
}

const StatCard = React.memo(function StatCard({ label, value, color }: StatCardProps) {
  return (
    <div
      className="flex flex-col gap-2 p-4 rounded-[10px]"
      style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130' }}
    >
      <span
        className="font-mono uppercase"
        style={{ fontSize: '11px', color: '#5A6480', letterSpacing: '0.05em' }}
      >
        {label}
      </span>
      <span
        className="font-mono"
        style={{ fontSize: '22px', fontWeight: 700, color: color ?? '#E8EAF0' }}
      >
        {value}
      </span>
    </div>
  )
})

interface ActivityRowProps {
  event: ActivityEvent
}

function areEventsEqual(prev: ActivityRowProps, next: ActivityRowProps) {
  return prev.event.id === next.event.id
}

const ActivityRow = React.memo(function ActivityRow({ event }: ActivityRowProps) {
  const { bg, color } = SEVERITY_STYLES[event.severity]
  const Icon = EVENT_ICONS[event.type]

  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{ borderBottom: '0.5px solid #1E2130' }}
    >
      <div
        className="flex items-center justify-center rounded-full shrink-0"
        style={{ width: '32px', height: '32px', backgroundColor: bg, color }}
      >
        <Icon size={14} />
      </div>
      <div className="flex-1 min-w-0">
        <div style={{ color: '#E8EAF0', fontSize: '13px', fontWeight: 500 }}>{event.title}</div>
        <div className="truncate" style={{ color: '#5A6480', fontSize: '12px' }}>{event.description}</div>
      </div>
      <div
        className="font-mono shrink-0"
        style={{ color: '#5A6480', fontSize: '11px' }}
      >
        {formatRelativeTime(event.timestamp)}
      </div>
    </div>
  )
}, areEventsEqual)

const SkeletonRow = React.memo(function SkeletonRow() {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{ borderBottom: '0.5px solid #1E2130' }}
    >
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <div className="flex-1 flex flex-col gap-1.5">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-2.5 w-48" />
      </div>
      <Skeleton className="h-2.5 w-14 shrink-0" />
    </div>
  )
})

interface SectionLabelProps {
  label: string
}

const SectionLabel = React.memo(function SectionLabel({ label }: SectionLabelProps) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-2"
      style={{ backgroundColor: '#0D0F14' }}
    >
      <span
        className="font-mono uppercase"
        style={{ fontSize: '10px', color: '#3D4460', letterSpacing: '0.08em' }}
      >
        {label}
      </span>
      <div className="flex-1" style={{ height: '0.5px', backgroundColor: '#1E2130' }} />
    </div>
  )
})

// ─── Page ──────────────────────────────────────────────────────────────────────

interface EventGroup {
  label: string
  events: ActivityEvent[]
}

export default function RecentPage() {
  const { data, isLoading, isError, refetch } = useRecentActivity()
  const events = data ?? []

  // Single-pass stats computation
  const stats = useMemo(() => {
    let missedCalls = 0
    let crmErrors = 0
    const uniqueActors = new Set<string>()
    for (const evt of events) {
      if (evt.type === 'call_missed') missedCalls++
      if (evt.type === 'crm_sync_failed') crmErrors++
      if (evt.actor) uniqueActors.add(evt.actor)
    }
    return { total: events.length, missedCalls, crmErrors, activeUsers: uniqueActors.size }
  }, [events])

  // Single-pass time-bucket grouping
  const grouped = useMemo((): EventGroup[] => {
    const now = Date.now()
    const lastHour: ActivityEvent[] = []
    const twoToSix: ActivityEvent[] = []
    const sixToTwentyFour: ActivityEvent[] = []

    for (const evt of events) {
      const ageHr = (now - new Date(evt.timestamp).getTime()) / 3_600_000
      if (ageHr < 1)       lastHour.push(evt)
      else if (ageHr < 6)  twoToSix.push(evt)
      else                 sixToTwentyFour.push(evt)
    }

    return [
      { label: 'Last hour',       events: lastHour },
      { label: '2–6 hours ago',   events: twoToSix },
      { label: '6–24 hours ago',  events: sixToTwentyFour },
    ].filter(g => g.events.length > 0)
  }, [events])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Recent Activity" />
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">

        <div className="grid grid-cols-4 gap-3">
          <StatCard label="Events Today"  value={isLoading ? '—' : stats.total} />
          <StatCard label="Missed Calls"  value={isLoading ? '—' : stats.missedCalls}  color="#E8A03A" />
          <StatCard label="CRM Errors"    value={isLoading ? '—' : stats.crmErrors}    color="#FF5C5C" />
          <StatCard label="Active Users"  value={isLoading ? '—' : stats.activeUsers}  color="#6E8FFF" />
        </div>

        <div
          className="overflow-hidden"
          style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130', borderRadius: '10px' }}
        >
          {isError ? (
            <EmptyState
              icon={Activity}
              title="Failed to load activity"
              description="Something went wrong while fetching recent events."
              action={{ label: 'Retry', onClick: () => { void refetch() } }}
            />
          ) : isLoading ? (
            Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
          ) : events.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recent activity"
              description="Events from the last 24 hours will appear here."
            />
          ) : (
            grouped.map(group => (
              <React.Fragment key={group.label}>
                <SectionLabel label={group.label} />
                {group.events.map(evt => (
                  <ActivityRow key={evt.id} event={evt} />
                ))}
              </React.Fragment>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
