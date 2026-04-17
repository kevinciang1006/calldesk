import { useQuery } from '@tanstack/react-query'
import type { CallLog } from '../types/call-log'
import { generateCallLogs } from '../data/generate-call-logs'

export const ALL_CALL_LOGS: CallLog[] = generateCallLogs(2000)

export function useCallLogs() {
  return useQuery({
    queryKey: ['call-logs'],
    queryFn: async (): Promise<CallLog[]> => {
      await new Promise(r => setTimeout(r, 600))
      return ALL_CALL_LOGS
    },
    staleTime: 30_000,
  })
}
