import React, { useState, useMemo, useCallback, lazy, Suspense } from 'react'
import { PhoneCall, Clock, CheckCircle, RefreshCw } from 'lucide-react'
import { useCallLogs } from '../hooks/useCallLogs'
import { useFilter } from '../hooks/useFilter'
import { usePagination } from '../hooks/usePagination'
import CallLogsTable from '../components/call-logs/CallLogsTable'
import FilterBar from '../components/ui/FilterBar'
import Pagination from '../components/ui/Pagination'
import Topbar from '../components/layout/Topbar'
import { formatDuration } from '../lib/utils'
import type { CallLog } from '../types/call-log'

const CallDetailPanel = lazy(() => import('../components/call-logs/CallDetailPanel'))

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Inbound', value: 'inbound' },
  { label: 'Outbound', value: 'outbound' },
  { label: 'Missed', value: 'missed' },
  { label: 'Today', value: 'today' },
]

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string
}

const StatCard = React.memo(function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <div className="flex flex-col gap-2 p-4 rounded-[10px]" style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130' }}>
      <div className="flex items-center gap-2" style={{ color: '#5A6480' }}>
        {icon}
        <span style={{ fontSize: '11px', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <div className="font-mono" style={{ fontSize: '22px', fontWeight: 700, color: '#E8EAF0' }}>{value}</div>
    </div>
  )
})

export default function CallLogsPage() {
  const { data: logs, isLoading, isError, refetch } = useCallLogs()
  const { direction, search, setDirection, setSearch, filterLogs } = useFilter()
  const [selectedLog, setSelectedLog] = useState<CallLog | null>(null)

  const allLogs = logs ?? []

  const stats = useMemo(() => {
    let answeredCount = 0
    let totalDuration = 0
    let syncedCount = 0
    for (const log of allLogs) {
      if (log.status === 'answered') { answeredCount++; totalDuration += log.duration }
      if (log.crmStatus === 'synced') syncedCount++
    }
    const total = allLogs.length
    return {
      total,
      avgDuration: answeredCount > 0 ? Math.round(totalDuration / answeredCount) : 0,
      answerRate: total > 0 ? Math.round((answeredCount / total) * 100) : 0,
      crmSynced: total > 0 ? Math.round((syncedCount / total) * 100) : 0,
    }
  }, [allLogs])

  const filtered = useMemo(() => filterLogs(allLogs), [filterLogs, allLogs])

  const { page, setPage, pageSize, paginate } = usePagination(25, [direction, search])
  const paginated = useMemo(() => paginate(filtered), [paginate, filtered])

  const handleSelect = useCallback((log: CallLog) => setSelectedLog(log), [])
  const handleClose = useCallback(() => setSelectedLog(null), [])
  const handleSearch = useCallback((q: string) => setSearch(q), [setSearch])
  const handleFilter = useCallback((v: string) => setDirection(v), [setDirection])
  const handleRetry = useCallback(() => { void refetch() }, [refetch])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Call Logs" onSearch={handleSearch} />
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        <div className="grid grid-cols-4 gap-3">
          <StatCard icon={<PhoneCall size={14} />} label="Total Calls" value={isLoading ? '—' : stats.total.toLocaleString()} />
          <StatCard icon={<Clock size={14} />} label="Avg Duration" value={isLoading ? '—' : formatDuration(stats.avgDuration)} />
          <StatCard icon={<CheckCircle size={14} />} label="Answer Rate" value={isLoading ? '—' : `${stats.answerRate}%`} />
          <StatCard icon={<RefreshCw size={14} />} label="CRM Synced" value={isLoading ? '—' : `${stats.crmSynced}%`} />
        </div>

        <FilterBar filters={FILTERS} active={direction} onChange={handleFilter} />

        <div className="overflow-x-auto min-w-0">
          <div style={{ minWidth: '700px' }}>
            <CallLogsTable logs={paginated} isLoading={isLoading} isError={isError} onSelect={handleSelect} onRetry={handleRetry} />
          </div>
        </div>

        {!isLoading && !isError && (
          <Pagination total={filtered.length} page={page} pageSize={pageSize} onChange={setPage} />
        )}
      </div>

      <Suspense fallback={null}>
        <CallDetailPanel log={selectedLog} onClose={handleClose} />
      </Suspense>
    </div>
  )
}
