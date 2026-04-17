export type CallDirection = 'inbound' | 'outbound'
export type CallStatus = 'answered' | 'missed' | 'voicemail' | 'transfer'
export type CrmStatus = 'synced' | 'pending' | 'failed'

export interface CallLog {
  id: string
  caller: { name: string; number: string }
  direction: CallDirection
  status: CallStatus
  duration: number
  timestamp: string
  crmStatus: CrmStatus
  device: string
  notes?: string
  tags?: string[]
}
