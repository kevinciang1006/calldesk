import React, { useCallback } from 'react'
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import type { CallLog } from '../../types/call-log'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import { formatDuration, formatTimestamp } from '../../lib/utils'

interface CallLogRowProps {
  log: CallLog
  onSelect: (log: CallLog) => void
}

const CRM_COLORS: Record<string, string> = {
  synced: '#2DCB8A',
  pending: '#E8A03A',
  failed: '#FF5C5C',
}

function areEqual(prev: CallLogRowProps, next: CallLogRowProps) {
  return prev.log.id === next.log.id && prev.onSelect === next.onSelect
}

const CallLogRow = React.memo(function CallLogRow({ log, onSelect }: CallLogRowProps) {
  const handleClick = useCallback(() => onSelect(log), [onSelect, log])

  return (
    <div
      onClick={handleClick}
      className="grid items-center px-3 cursor-pointer transition-colors"
      style={{
        gridTemplateColumns: '32px 1.6fr 1fr 90px 80px 80px 90px',
        height: '48px',
        borderBottom: '0.5px solid #1E2130',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#151A28')}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <Avatar name={log.caller.name} size="sm" />
      <div className="pl-2 min-w-0">
        <div className="truncate" style={{ color: '#E8EAF0', fontSize: '13px', fontWeight: 500 }}>{log.caller.name}</div>
        <div className="truncate font-mono" style={{ color: '#5A6480', fontSize: '11px' }}>{log.caller.number}</div>
      </div>
      <div className="flex items-center gap-1.5" style={{ color: log.direction === 'inbound' ? '#2DCB8A' : '#FF5C5C', fontSize: '12px' }}>
        {log.direction === 'inbound' ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
        <span>{log.direction === 'inbound' ? 'Inbound' : 'Outbound'}</span>
      </div>
      <div><Badge variant={log.status} /></div>
      <div className="font-mono" style={{ color: '#9098B2', fontSize: '12px' }}>{formatDuration(log.duration)}</div>
      <div className="font-mono" style={{ color: '#9098B2', fontSize: '11px' }}>{formatTimestamp(log.timestamp)}</div>
      <div className="flex items-center gap-1.5">
        <div className="rounded-full" style={{ width: '6px', height: '6px', backgroundColor: CRM_COLORS[log.crmStatus], minWidth: '6px' }} />
        <span className="capitalize" style={{ color: '#9098B2', fontSize: '12px' }}>{log.crmStatus}</span>
      </div>
    </div>
  )
}, areEqual)

export default CallLogRow
