import type { Device, DeviceStatus, DeviceType } from '../types/device'

function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const MODELS: Record<DeviceType, string[]> = {
  desk_phone: ['Cisco 8841', 'Polycom VVX 450', 'Yealink T54W', 'Grandstream GXP2170'],
  softphone:  ['Softphone Web'],
  mobile:     ['Mobile App iOS', 'Mobile App Android'],
  headset:    ['Jabra Evolve2'],
}

const LOCATIONS = ['New York HQ', 'London Office', 'Remote', 'Sydney Branch', 'Singapore Office']

const USER_NAMES = [
  'Alice Thompson', 'Bob Martinez', 'Carol White', 'Derek Johnson', 'Elena Chen',
  'Frank Williams', 'Grace Lee', 'Henry Davis', 'Iris Brown', 'Jack Wilson',
  'Kate Taylor', 'Liam Anderson', 'Mia Thomas', 'Noah Jackson', 'Olivia Harris',
  'Paul Garcia', 'Quinn Robinson', 'Rachel Clark', 'Sam Lewis', 'Tina Walker',
  'Uma Scott', 'Victor Young', 'Wendy King', 'Xavier Wright', 'Yara Hill',
  'Zara Green', 'Aaron Baker', 'Bella Adams', 'Carlos Nelson', 'Diana Carter',
]

function toEmail(name: string) {
  return name.toLowerCase().replace(/\s+/g, '.') + '@calldesk.io'
}

function formatMac(rand: () => number): string {
  return Array.from({ length: 6 }, () =>
    Math.floor(rand() * 256).toString(16).padStart(2, '0')
  ).join(':')
}

export function generateDevices(count: number): Device[] {
  const rand = mulberry32(55)
  const devices: Device[] = []
  const now = Date.now()

  for (let i = 0; i < count; i++) {
    const typeRand = rand()
    let type: DeviceType
    if (typeRand < 0.40)      type = 'desk_phone'
    else if (typeRand < 0.75) type = 'softphone'
    else if (typeRand < 0.90) type = 'mobile'
    else                      type = 'headset'

    const statusRand = rand()
    let status: DeviceStatus
    if (statusRand < 0.60)      status = 'online'
    else if (statusRand < 0.80) status = 'offline'
    else if (statusRand < 0.92) status = 'degraded'
    else                        status = 'unregistered'

    const models = MODELS[type]
    const model = models[Math.floor(rand() * models.length)]
    const assignedTo = USER_NAMES[i % USER_NAMES.length]
    const location = LOCATIONS[Math.floor(rand() * LOCATIONS.length)]

    const usePrivateRange = rand() < 0.5
    const ipAddress = usePrivateRange
      ? `192.168.${Math.floor(rand() * 5) + 1}.${Math.floor(rand() * 254) + 1}`
      : `10.0.${Math.floor(rand() * 10)}.${Math.floor(rand() * 254) + 1}`

    let uptimePercent: number
    if (status === 'online')       uptimePercent = 95 + Math.floor(rand() * 5)
    else if (status === 'degraded') uptimePercent = 60 + Math.floor(rand() * 25)
    else                            uptimePercent = 0

    let lastSeenMsAgo: number
    if (status === 'online')            lastSeenMsAgo = Math.floor(rand() * 5 * 60_000)
    else if (status === 'degraded')     lastSeenMsAgo = Math.floor(rand() * 2 * 3_600_000)
    else                                lastSeenMsAgo = Math.floor(rand() * 7 * 86_400_000)

    const major = Math.floor(rand() * 5) + 1
    const minor = Math.floor(rand() * 10)
    const patch = Math.floor(rand() * 20)
    const prefix = model.split(' ')[0].toUpperCase().slice(0, 4)

    devices.push({
      id: `dev-${i.toString().padStart(3, '0')}`,
      name: `${prefix}-${(i + 1).toString().padStart(3, '0')}`,
      type,
      model,
      assignedTo,
      assignedToEmail: toEmail(assignedTo),
      status,
      ipAddress,
      macAddress: formatMac(rand),
      lastSeen: new Date(now - lastSeenMsAgo).toISOString(),
      firmwareVersion: `${major}.${minor}.${patch}`,
      location,
      callsToday: status === 'offline' || status === 'unregistered'
        ? 0
        : Math.floor(rand() * 45),
      uptimePercent,
    })
  }

  return devices
}
