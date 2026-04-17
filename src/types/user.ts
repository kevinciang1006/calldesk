export type UserRole = 'admin' | 'agent' | 'viewer'
export type UserStatus = 'active' | 'inactive'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  lastActive: string
  callCount: number
}
