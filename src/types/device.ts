export type DeviceStatus = 'online' | 'offline' | 'degraded' | 'unregistered'
export type DeviceType = 'desk_phone' | 'softphone' | 'mobile' | 'headset'

export interface Device {
  id: string
  name: string
  type: DeviceType
  model: string
  assignedTo: string
  assignedToEmail: string
  status: DeviceStatus
  ipAddress: string
  macAddress: string
  lastSeen: string // ISO
  firmwareVersion: string
  location: string
  callsToday: number
  uptimePercent: number
}
