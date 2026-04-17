import { useState, useMemo, useCallback } from 'react'
import type { CallLog } from '../types/call-log'

export function useFilter() {
  const [direction, setDirection] = useState<string>('all')
  const [status, setStatus] = useState<string>('all')
  const [search, setSearch] = useState('')

  const filterLogs = useCallback((logs: CallLog[]): CallLog[] => {
    const q = search.toLowerCase()
    const today = new Date().toDateString()
    return logs.filter(log => {
      if (direction === 'inbound' && log.direction !== 'inbound') return false
      if (direction === 'outbound' && log.direction !== 'outbound') return false
      if (direction === 'missed' && log.status !== 'missed') return false
      if (direction === 'today' && new Date(log.timestamp).toDateString() !== today) return false
      if (status !== 'all' && log.status !== status) return false
      if (q && !log.caller.name.toLowerCase().includes(q) && !log.caller.number.includes(q)) return false
      return true
    })
  }, [direction, status, search])

  return { direction, status, search, setDirection, setStatus, setSearch, filterLogs }
}
