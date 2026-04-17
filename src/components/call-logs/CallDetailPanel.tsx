import React, { useEffect, useRef, useCallback, useState, lazy, Suspense } from 'react'
import { X, ArrowUpRight, ArrowDownLeft, RefreshCw } from 'lucide-react'
import type { CallLog } from '../../types/call-log'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import { formatTimestamp } from '../../lib/utils'

const RecordingPlayer = lazy(() => import('./RecordingPlayer'))

const CRM_COLORS: Record<string, string> = {
  synced: '#2DCB8A',
  pending: '#E8A03A',
  failed: '#FF5C5C',
}

interface CallDetailPanelProps {
  log: CallLog | null
  onClose: () => void
}

const CallDetailPanel = React.memo(function CallDetailPanel({ log, onClose }: CallDetailPanelProps) {
  const [notes, setNotes] = useState('')
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (log) setNotes(log.notes ?? '')
  }, [log])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose()
  }, [onClose])

  const isOpen = log !== null

  return (
    <>
      <div
        ref={backdropRef}
        onClick={handleBackdropClick}
        className="fixed inset-0 z-20 pointer-events-none md:pointer-events-none"
        style={{ backgroundColor: isOpen ? 'rgba(0,0,0,0.4)' : 'transparent', transition: 'background-color 0.2s', display: isOpen ? 'block' : 'none' }}
      />
      <aside
        className="fixed right-0 top-0 h-full z-30 flex flex-col overflow-y-auto"
        style={{
          width: '380px',
          backgroundColor: '#111420',
          borderLeft: '0.5px solid #1E2130',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {log && (
          <>
            <div className="flex items-start justify-between p-4" style={{ borderBottom: '0.5px solid #1E2130' }}>
              <div className="flex items-center gap-3">
                <Avatar name={log.caller.name} size="md" />
                <div>
                  <div style={{ color: '#E8EAF0', fontSize: '14px', fontWeight: 500 }}>{log.caller.name}</div>
                  <div className="font-mono" style={{ color: '#5A6480', fontSize: '12px' }}>{log.caller.number}</div>
                </div>
              </div>
              <button onClick={onClose} className="cursor-pointer rounded-md p-1" style={{ color: '#5A6480', backgroundColor: 'transparent', border: 'none' }}>
                <X size={16} />
              </button>
            </div>

            <div className="p-4 flex flex-col gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1" style={{ color: log.direction === 'inbound' ? '#2DCB8A' : '#FF5C5C', fontSize: '12px' }}>
                  {log.direction === 'inbound' ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                  <span>{log.direction}</span>
                </div>
                <Badge variant={log.status} />
                <span className="font-mono" style={{ color: '#9098B2', fontSize: '11px' }}>{formatTimestamp(log.timestamp)}</span>
              </div>

              <div>
                <p style={{ color: '#5A6480', fontSize: '11px', marginBottom: '8px', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recording</p>
                <Suspense fallback={<div style={{ height: '56px', backgroundColor: '#0D0F14', borderRadius: '8px' }} />}>
                  <RecordingPlayer duration={log.duration} hasRecording={log.status === 'answered' || log.status === 'voicemail'} />
                </Suspense>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#0D0F14', border: '0.5px solid #1E2130' }}>
                <RefreshCw size={14} style={{ color: CRM_COLORS[log.crmStatus] }} />
                <div>
                  <div className="capitalize" style={{ color: CRM_COLORS[log.crmStatus], fontSize: '13px', fontWeight: 500 }}>CRM {log.crmStatus}</div>
                  <div style={{ color: '#5A6480', fontSize: '11px' }}>via {log.device}</div>
                </div>
              </div>

              {log.tags && log.tags.length > 0 && (
                <div>
                  <p style={{ color: '#5A6480', fontSize: '11px', marginBottom: '8px', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {log.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-md text-xs" style={{ backgroundColor: '#1A1F2E', color: '#3D6BFF', border: '0.5px solid #2A2F42' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p style={{ color: '#5A6480', fontSize: '11px', marginBottom: '8px', fontFamily: 'Space Mono, monospace', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Notes</p>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add call notes..."
                  rows={4}
                  className="w-full rounded-md px-3 py-2 resize-none outline-none"
                  style={{
                    backgroundColor: '#0D0F14', border: '0.5px solid #2A2F42',
                    color: '#E8EAF0', fontSize: '13px', fontFamily: 'DM Sans, sans-serif',
                  }}
                />
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  )
})

export default CallDetailPanel
