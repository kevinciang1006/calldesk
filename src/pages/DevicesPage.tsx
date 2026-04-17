import React, { useState, useMemo, useCallback } from 'react'
import { Monitor, Globe, Smartphone, Headphones, MapPin, Phone, Activity } from 'lucide-react'
import { useDevices } from '../hooks/useDevices'
import Topbar from '../components/layout/Topbar'
import FilterBar from '../components/ui/FilterBar'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import { formatRelativeTime } from '../lib/utils'
import type { Device, DeviceStatus, DeviceType } from '../types/device'

// ─── Static maps (module-level — never recreated) ──────────────────────────────

const STATUS_ACCENT: Record<DeviceStatus, string> = {
  online:       '#2DCB8A',
  offline:      '#FF5C5C',
  degraded:     '#E8A03A',
  unregistered: '#3D4460',
}

type DeviceIconComponent = React.ComponentType<{ size?: number }>

const TYPE_ICONS: Record<DeviceType, DeviceIconComponent> = {
  desk_phone: Monitor,
  softphone:  Globe,
  mobile:     Smartphone,
  headset:    Headphones,
}

const FILTERS = [
  { label: 'All',          value: 'all' },
  { label: 'Online',       value: 'online' },
  { label: 'Offline',      value: 'offline' },
  { label: 'Degraded',     value: 'degraded' },
  { label: 'Unregistered', value: 'unregistered' },
]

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

interface DeviceCardProps {
  device: Device
}

function areDevicesEqual(prev: DeviceCardProps, next: DeviceCardProps) {
  return prev.device.id === next.device.id
}

const DeviceCard = React.memo(function DeviceCard({ device }: DeviceCardProps) {
  const TypeIcon = TYPE_ICONS[device.type]
  const accentColor = STATUS_ACCENT[device.status]

  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-[10px] relative overflow-hidden"
      style={{
        backgroundColor: '#111420',
        border: '0.5px solid #1E2130',
        borderBottom: `2px solid ${accentColor}`,
      }}
    >
      {/* Header: type icon + name + status badge */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="flex items-center justify-center rounded-md shrink-0"
            style={{ width: '28px', height: '28px', backgroundColor: '#1A1F2E', color: '#9098B2' }}
          >
            <TypeIcon size={14} />
          </div>
          <span className="truncate font-mono" style={{ color: '#E8EAF0', fontSize: '13px', fontWeight: 700 }}>
            {device.name}
          </span>
        </div>
        <Badge variant={device.status} />
      </div>

      {/* Assigned user */}
      <div className="flex items-center gap-2">
        <Avatar name={device.assignedTo} size="sm" />
        <div className="min-w-0">
          <div className="truncate" style={{ color: '#E8EAF0', fontSize: '12px', fontWeight: 500 }}>{device.assignedTo}</div>
          <div className="truncate" style={{ color: '#5A6480', fontSize: '11px' }}>{device.assignedToEmail}</div>
        </div>
      </div>

      {/* Location pill */}
      <div className="flex items-center gap-1.5">
        <MapPin size={10} style={{ color: '#5A6480' }} />
        <span
          className="px-2 py-0.5 rounded-md"
          style={{ fontSize: '11px', color: '#9098B2', backgroundColor: '#0D0F14', border: '0.5px solid #1E2130' }}
        >
          {device.location}
        </span>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Phone size={10} style={{ color: '#5A6480' }} />
          <span className="font-mono" style={{ color: '#9098B2', fontSize: '11px' }}>
            {device.callsToday} calls today
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Activity size={10} style={{ color: '#5A6480' }} />
          <span className="font-mono" style={{ color: '#9098B2', fontSize: '11px' }}>
            {device.uptimePercent}% uptime
          </span>
        </div>
      </div>

      {/* Last seen */}
      <div style={{ borderTop: '0.5px solid #1E2130', paddingTop: '8px' }}>
        <span style={{ color: '#3D4460', fontSize: '11px' }}>Last seen </span>
        <span className="font-mono" style={{ color: '#5A6480', fontSize: '11px' }}>
          {formatRelativeTime(device.lastSeen)}
        </span>
        <span style={{ color: '#3D4460', fontSize: '11px' }}> · {device.model} · v{device.firmwareVersion}</span>
      </div>
    </div>
  )
}, areDevicesEqual)

const SkeletonCard = React.memo(function SkeletonCard() {
  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-[10px]"
      style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130' }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Skeleton className="w-7 h-7 rounded-md" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-5 w-16 rounded" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="w-6 h-6 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-2.5 w-36" />
        </div>
      </div>
      <Skeleton className="h-5 w-24 rounded-md" />
      <div className="flex gap-4">
        <Skeleton className="h-2.5 w-20" />
        <Skeleton className="h-2.5 w-20" />
      </div>
      <Skeleton className="h-2.5 w-40 mt-1" />
    </div>
  )
})

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function DevicesPage() {
  const { data, isLoading, isError, refetch } = useDevices()
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')

  const allDevices = data ?? []

  // Single-pass stats (from full unfiltered dataset)
  const stats = useMemo(() => {
    let onlineCount = 0
    let offlineDegradedCount = 0
    let totalUptime = 0
    let uptimeCount = 0
    for (const d of allDevices) {
      if (d.status === 'online') {
        onlineCount++
        totalUptime += d.uptimePercent
        uptimeCount++
      }
      if (d.status === 'offline' || d.status === 'degraded') offlineDegradedCount++
    }
    return {
      total: allDevices.length,
      online: onlineCount,
      offlineDegraded: offlineDegradedCount,
      avgUptime: uptimeCount > 0 ? Math.round(totalUptime / uptimeCount) : 0,
    }
  }, [allDevices])

  // Single-pass filter: status + search combined
  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return allDevices.filter(d => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false
      if (q &&
        !d.name.toLowerCase().includes(q) &&
        !d.assignedTo.toLowerCase().includes(q) &&
        !d.location.toLowerCase().includes(q)
      ) return false
      return true
    })
  }, [allDevices, statusFilter, search])

  const handleFilter = useCallback((v: string) => setStatusFilter(v), [])
  const handleSearch = useCallback((q: string) => setSearch(q), [])
  const handleRetry = useCallback(() => { void refetch() }, [refetch])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Devices" onSearch={handleSearch} />
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">

        <div className="grid grid-cols-4 gap-3">
          <StatCard label="Total Devices"    value={isLoading ? '—' : stats.total} />
          <StatCard label="Online"           value={isLoading ? '—' : stats.online}           color="#2DCB8A" />
          <StatCard label="Offline/Degraded" value={isLoading ? '—' : stats.offlineDegraded}  color="#FF5C5C" />
          <StatCard label="Avg Uptime"       value={isLoading ? '—' : `${stats.avgUptime}%`}  color="#6E8FFF" />
        </div>

        <FilterBar filters={FILTERS} active={statusFilter} onChange={handleFilter} />

        {isError ? (
          <EmptyState
            icon={Monitor}
            title="Failed to load devices"
            description="Something went wrong while fetching device data."
            action={{ label: 'Retry', onClick: handleRetry }}
          />
        ) : isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Monitor}
            title="No devices found"
            description="No devices match your current filter."
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {filtered.map(device => <DeviceCard key={device.id} device={device} />)}
          </div>
        )}
      </div>
    </div>
  )
}
