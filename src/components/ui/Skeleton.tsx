import React from 'react'
import { cn } from '../../lib/utils'

interface SkeletonProps {
  className?: string
}

const Skeleton = React.memo(function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('rounded animate-pulse', className)}
      style={{ backgroundColor: '#1E2130' }}
    />
  )
})

export default Skeleton
