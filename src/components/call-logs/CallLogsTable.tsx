import React from 'react'
import { PhoneOff } from 'lucide-react'
import type { CallLog } from '../../types/call-log'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import CallLogRow from './CallLogRow'

const HEADERS = [
  { label: '', width: '32px' },
  { label: 'Caller', width: '1.6fr' },
  { label: 'Direction', width: '1fr' },
  { label: 'Status', width: '90px' },
  { label: 'Duration', width: '80px' },
  { label: 'Time', width: '80px' },
  { label: 'CRM', width: '90px' },
]

interface CallLogsTableProps {
  logs: CallLog[]
  isLoading: boolean
  isError: boolean
  onSelect: (log: CallLog) => void
  onRetry: () => void
}

const SkeletonRow = React.memo(function SkeletonRow() {
  return (
    <div
      className="grid items-center px-3"
      style={{
        gridTemplateColumns: '32px 1.6fr 1fr 90px 80px 80px 90px',
        height: '48px',
        borderBottom: '0.5px solid #1E2130',
      }}
    >
      <Skeleton className="w-8 h-8 rounded-full" />
      <div className="pl-2 flex flex-col gap-1.5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-2.5 w-20" />
      </div>
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-5 w-16 rounded" />
      <Skeleton className="h-3 w-10" />
      <Skeleton className="h-3 w-14" />
      <Skeleton className="h-3 w-14" />
    </div>
  )
})

const CallLogsTable = React.memo(function CallLogsTable({ logs, isLoading, isError, onSelect, onRetry }: CallLogsTableProps) {
  return (
    <div
      className="overflow-hidden"
      style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130', borderRadius: '10px' }}
    >
      <div
        className="grid px-3"
        style={{
          gridTemplateColumns: '32px 1.6fr 1fr 90px 80px 80px 90px',
          height: '34px',
          borderBottom: '0.5px solid #1E2130',
        }}
      >
        {HEADERS.map((h, i) => (
          <div
            key={i}
            className="flex items-center font-mono uppercase"
            style={{ fontSize: '11px', color: '#3D4460', letterSpacing: '0.05em', paddingLeft: i === 1 ? '8px' : undefined }}
          >
            {h.label}
          </div>
        ))}
      </div>

      {isError ? (
        <EmptyState
          icon={PhoneOff}
          title="Failed to load calls"
          description="Something went wrong while fetching call logs."
          action={{ label: 'Retry', onClick: onRetry }}
        />
      ) : isLoading ? (
        Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
      ) : logs.length === 0 ? (
        <EmptyState
          icon={PhoneOff}
          title="No calls found"
          description="No call logs match your current filter."
        />
      ) : (
        logs.map(log => <CallLogRow key={log.id} log={log} onSelect={onSelect} />)
      )}
    </div>
  )
})

export default CallLogsTable
