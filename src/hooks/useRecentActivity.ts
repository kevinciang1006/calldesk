import { useQuery } from '@tanstack/react-query'
import type { ActivityEvent } from '../types/activity'
import { ALL_CALL_LOGS } from './useCallLogs'
import { generateRecentActivity } from '../data/generate-recent'

const ALL_RECENT_ACTIVITY: ActivityEvent[] = generateRecentActivity(ALL_CALL_LOGS)

export function useRecentActivity() {
  return useQuery({
    queryKey: ['recent-activity'],
    queryFn: async (): Promise<ActivityEvent[]> => {
      await new Promise(r => setTimeout(r, 600))
      return ALL_RECENT_ACTIVITY
    },
    staleTime: 30_000,
    refetchInterval: 30_000,
  })
}
