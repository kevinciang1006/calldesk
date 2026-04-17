import type { CallLog, CallDirection, CallStatus, CrmStatus } from '../types/call-log'
import type { User, UserRole, UserStatus } from '../types/user'

function mulberry32(seed: number) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

// 80 realistic international names
const NAMES = [
  'James Morrison', 'Emily Chen', 'Michael Torres', 'Sarah Johnson', 'David Williams',
  'Jessica Lee', 'Robert Brown', 'Ashley Davis', 'William Martinez', 'Amanda Wilson',
  'Christopher Anderson', 'Stephanie Taylor', 'Matthew Thomas', 'Megan Jackson', 'Joshua White',
  'Hannah Harris', 'Andrew Thompson', 'Samantha Garcia', 'Daniel Martinez', 'Lauren Robinson',
  // UK names
  'Oliver Smith', 'Emma Jones', 'Harry Williams', 'Sophia Brown', 'Jack Taylor',
  'Isabella Davies', 'George Evans', 'Mia Wilson', 'Charlie Thomas', 'Amelia Roberts',
  // Brazilian names
  'Rafael Silva', 'Ana Oliveira', 'Lucas Santos', 'Fernanda Costa', 'Gabriel Rodrigues',
  'Julia Ferreira', 'Mateus Alves', 'Isabela Pereira', 'Guilherme Lopes', 'Mariana Souza',
  'Pedro Carvalho', 'Beatriz Lima', 'Bruno Gomes', 'Camila Martins', 'Felipe Barbosa',
  // Indonesian names
  'Budi Santoso', 'Siti Rahayu', 'Agus Purnomo', 'Dewi Kusuma', 'Hendra Wijaya',
  'Rina Puspita', 'Dian Pratama', 'Yuli Wati', 'Eko Nugroho', 'Fitri Handayani',
  'Bambang Supriyadi', 'Wulandari Putri', 'Surya Hidayat', 'Nisa Permata', 'Joko Susilo',
  // French names
  'Pierre Dupont', 'Marie Leroy', 'Jean-Claude Bernard', 'Sophie Martin', 'François Petit',
  'Isabelle Thomas', 'Philippe Durand', 'Camille Laurent', 'Nicolas Moreau', 'Julie Simon',
  'Antoine Lefebvre', 'Céline Roux', 'Maxime Girard', 'Audrey Bonnet', 'Julien Morel',
  // More US names
  'Kevin Mitchell', 'Lauren Carter', 'Brian Nguyen', 'Melissa Patel', 'Jason Kim',
  'Rachel Green', 'Tyler Brooks', 'Heather Hayes', 'Dylan Parker', 'Monica Rivera',
]

// Phone numbers matching country codes
const PHONE_PREFIXES: Record<string, string[]> = {
  US: ['+1 (555) 2', '+1 (555) 3', '+1 (555) 4', '+1 (212) 5', '+1 (415) 6'],
  UK: ['+44 20 7', '+44 161 ', '+44 121 '],
  BR: ['+55 11 9', '+55 21 9', '+55 31 9'],
  ID: ['+62 812 ', '+62 821 ', '+62 851 '],
  FR: ['+33 1 4', '+33 6 7', '+33 7 8'],
}

const DEVICES = ['iPhone 14', 'iPhone 15 Pro', 'Desk Phone', 'Web App', 'Android', 'MacBook']
const TAGS = ['Follow-up', 'Demo', 'Support', 'Billing', 'Technical', 'Onboarding', 'Renewal']
const NOTES_POOL = [
  'Customer interested in premium plan upgrade.',
  'Called about billing issue, resolved successfully.',
  'Requested demo of new features.',
  'Followed up on previous support ticket.',
  'Lead from recent marketing campaign.',
  'Technical issue with integration, escalated to engineering.',
  'Renewal discussion, positive outcome expected.',
  'Requested callback from senior account manager.',
]

export function generateCallLogs(count: number): CallLog[] {
  const rand = mulberry32(42)
  const logs: CallLog[] = []
  const now = Date.now()

  for (let i = 0; i < count; i++) {
    const nameIndex = Math.floor(rand() * NAMES.length)
    const name = NAMES[nameIndex]

    // Determine country from name position for phone formatting
    const countryKeys = Object.keys(PHONE_PREFIXES)
    const countryIndex = Math.floor(nameIndex / (NAMES.length / countryKeys.length))
    const countryKey = countryKeys[Math.min(countryIndex, countryKeys.length - 1)]
    const prefixes = PHONE_PREFIXES[countryKey]
    const prefix = prefixes[Math.floor(rand() * prefixes.length)]
    const suffix = String(Math.floor(rand() * 9000) + 1000)
    const number = prefix + suffix

    const dirRand = rand()
    const direction: CallDirection = dirRand < 0.58 ? 'inbound' : 'outbound'

    const statusRand = rand()
    let status: CallStatus
    if (statusRand < 0.60) status = 'answered'
    else if (statusRand < 0.80) status = 'missed'
    else if (statusRand < 0.92) status = 'voicemail'
    else status = 'transfer'

    let duration = 0
    if (status === 'answered') duration = Math.floor(rand() * 870) + 30
    else if (status === 'voicemail') duration = Math.floor(rand() * 50) + 10

    const crmRand = rand()
    let crmStatus: CrmStatus
    if (crmRand < 0.74) crmStatus = 'synced'
    else if (crmRand < 0.90) crmStatus = 'pending'
    else crmStatus = 'failed'

    // Business-hours weighted timestamp
    const dayOffset = Math.floor(rand() * 90)
    const hourRand = rand()
    // Weight toward 9am-5pm: use beta-like distribution
    const hour = hourRand < 0.75
      ? Math.floor(rand() * 8) + 9  // 9am-5pm (75%)
      : Math.floor(rand() * 16)     // any hour (25%)
    const minute = Math.floor(rand() * 60)
    const timestamp = new Date(now - dayOffset * 24 * 60 * 60 * 1000)
    timestamp.setHours(hour, minute, 0, 0)

    const device = DEVICES[Math.floor(rand() * DEVICES.length)]

    const hasTags = status === 'answered' && rand() < 0.30
    const hasNotes = status === 'answered' && rand() < 0.15

    logs.push({
      id: `cl-${i.toString().padStart(5, '0')}`,
      caller: { name, number },
      direction,
      status,
      duration,
      timestamp: timestamp.toISOString(),
      crmStatus,
      device,
      ...(hasTags && { tags: [TAGS[Math.floor(rand() * TAGS.length)], TAGS[Math.floor(rand() * TAGS.length)]].filter((t, i, a) => a.indexOf(t) === i).slice(0, 2) }),
      ...(hasNotes && { notes: NOTES_POOL[Math.floor(rand() * NOTES_POOL.length)] }),
    })
  }

  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

const USER_NAMES = [
  'Alice Thompson', 'Bob Martinez', 'Carol White', 'Derek Johnson', 'Elena Chen',
  'Frank Williams', 'Grace Lee', 'Henry Davis', 'Iris Brown', 'Jack Wilson',
  'Kate Taylor', 'Liam Anderson', 'Mia Thomas', 'Noah Jackson', 'Olivia Harris',
  'Paul Garcia', 'Quinn Robinson', 'Rachel Clark', 'Sam Lewis', 'Tina Walker',
  'Uma Scott', 'Victor Young', 'Wendy King', 'Xavier Wright', 'Yara Hill',
  'Zara Green', 'Aaron Baker', 'Bella Adams', 'Carlos Nelson', 'Diana Carter',
  'Ethan Mitchell', 'Fiona Perez', 'George Roberts', 'Hannah Turner', 'Ivan Phillips',
  'Julia Campbell', 'Karl Parker', 'Laura Evans', 'Mike Edwards', 'Nancy Collins',
  'Oscar Stewart', 'Penny Sanchez', 'Quinn Morris', 'Rose Rogers', 'Steve Reed',
  'Tamara Cook', 'Ulysses Morgan', 'Vera Bell', 'Wade Murphy', 'Xena Bailey',
]

export function generateUsers(count: number): User[] {
  const rand = mulberry32(99)
  const users: User[] = []

  for (let i = 0; i < count; i++) {
    const name = USER_NAMES[i % USER_NAMES.length]
    const email = name.toLowerCase().replace(/\s+/g, '.') + '@calldesk.io'

    let role: UserRole
    if (i < 5) role = 'admin'
    else if (i < 40) role = 'agent'
    else role = 'viewer'

    const status: UserStatus = i < 42 ? 'active' : 'inactive'
    const daysAgo = Math.floor(rand() * 30)
    const lastActive = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString()
    const callCount = Math.floor(rand() * 800)

    users.push({
      id: `u-${i.toString().padStart(3, '0')}`,
      name,
      email,
      role,
      status,
      lastActive,
      callCount,
    })
  }

  return users
}
