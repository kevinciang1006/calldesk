export type ActivityEventType =
  | 'call_answered'
  | 'call_missed'
  | 'call_transferred'
  | 'voicemail_left'
  | 'crm_sync_failed'
  | 'crm_sync_recovered'
  | 'user_login'
  | 'device_offline'
  | 'device_online'

export type ActivitySeverity = 'info' | 'warning' | 'error' | 'success'

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  title: string
  description: string
  timestamp: string // ISO
  actor?: string
  severity: ActivitySeverity
}
