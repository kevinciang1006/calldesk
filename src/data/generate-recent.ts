import type { CallLog } from '../types/call-log'
import type { ActivityEvent, ActivityEventType, ActivitySeverity } from '../types/activity'

function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

type EventTemplate = {
  type: ActivityEventType
  severity: ActivitySeverity
  title: string
  description: string
}

const SYSTEM_TEMPLATES: EventTemplate[] = [
  { type: 'crm_sync_failed',     severity: 'error',   title: 'CRM sync failed',      description: 'Salesforce connection timed out after 30s' },
  { type: 'crm_sync_recovered',  severity: 'success', title: 'CRM sync recovered',   description: 'Connection restored, 12 records synced' },
  { type: 'user_login',          severity: 'info',    title: 'User logged in',        description: 'Session started from Chrome on macOS' },
  { type: 'user_login',          severity: 'info',    title: 'User logged in',        description: 'Session started from Safari on iOS' },
  { type: 'device_offline',      severity: 'warning', title: 'Device went offline',   description: 'SIP registration lost — check network connection' },
  { type: 'device_online',       severity: 'success', title: 'Device came online',    description: 'SIP registration successful' },
  { type: 'crm_sync_failed',     severity: 'error',   title: 'CRM sync failed',       description: 'HubSpot API rate limit exceeded (429)' },
  { type: 'device_offline',      severity: 'warning', title: 'Device went offline',   description: 'Firmware update reboot in progress' },
  { type: 'crm_sync_recovered',  severity: 'success', title: 'CRM sync recovered',   description: 'Rate limit cleared, 7 records synced' },
  { type: 'user_login',          severity: 'info',    title: 'User logged in',        description: 'Session started from Firefox on Windows' },
]

const SYSTEM_ACTORS = [
  'Alice Thompson', 'Bob Martinez', 'Carol White', 'Derek Johnson', 'Elena Chen',
  'Frank Williams', 'Grace Lee', 'Henry Davis', 'Iris Brown', 'Jack Wilson',
]

const STATUS_TO_TYPE: Record<string, ActivityEventType> = {
  answered: 'call_answered',
  missed:   'call_missed',
  transfer: 'call_transferred',
  voicemail: 'voicemail_left',
}

const STATUS_TO_SEVERITY: Record<string, ActivitySeverity> = {
  answered: 'success',
  missed:   'warning',
  transfer: 'info',
  voicemail: 'info',
}

const STATUS_TO_TITLE: Record<string, string> = {
  answered:  'Call answered',
  missed:    'Missed call',
  transfer:  'Call transferred',
  voicemail: 'Voicemail left',
}

export function generateRecentActivity(logs: CallLog[]): ActivityEvent[] {
  const rand = mulberry32(77)
  const now = Date.now()
  const oneDayMs = 24 * 60 * 60 * 1000
  const events: ActivityEvent[] = []

  // Convert last-24h call logs to activity events
  for (const log of logs) {
    if (now - new Date(log.timestamp).getTime() >= oneDayMs) continue
    events.push({
      id: `evt-call-${log.id}`,
      type: STATUS_TO_TYPE[log.status],
      title: STATUS_TO_TITLE[log.status],
      description: `${log.caller.name} · ${log.caller.number}`,
      timestamp: log.timestamp,
      actor: log.caller.name,
      severity: STATUS_TO_SEVERITY[log.status],
    })
  }

  // Supplement with 20 generated system events spread across last 24h
  for (let i = 0; i < 20; i++) {
    const msAgo = Math.floor(rand() * oneDayMs)
    const template = SYSTEM_TEMPLATES[Math.floor(rand() * SYSTEM_TEMPLATES.length)]
    const actor = SYSTEM_ACTORS[Math.floor(rand() * SYSTEM_ACTORS.length)]
    events.push({
      id: `evt-sys-${i}`,
      type: template.type,
      title: template.title,
      description: template.description,
      timestamp: new Date(now - msAgo).toISOString(),
      actor,
      severity: template.severity,
    })
  }

  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
