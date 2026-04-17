import { useQuery } from '@tanstack/react-query'
import type { Device } from '../types/device'
import { generateDevices } from '../data/generate-devices'

const ALL_DEVICES: Device[] = generateDevices(30)

export function useDevices() {
  return useQuery({
    queryKey: ['devices'],
    queryFn: async (): Promise<Device[]> => {
      await new Promise(r => setTimeout(r, 500))
      return ALL_DEVICES
    },
    staleTime: 30_000,
  })
}
