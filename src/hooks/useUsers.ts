import { useQuery } from '@tanstack/react-query'
import type { User } from '../types/user'
import { generateUsers } from '../data/generate-call-logs'

const ALL_USERS: User[] = generateUsers(50)

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async (): Promise<User[]> => {
      await new Promise(r => setTimeout(r, 400))
      return ALL_USERS
    },
    staleTime: 30_000,
  })
}
