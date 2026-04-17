import React from 'react'
import { Users } from 'lucide-react'
import type { User } from '../../types/user'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import UserRow from './UserRow'

const HEADERS = ['', 'Name', 'Role', 'Status', 'Last Active', 'Calls']

interface UsersTableProps {
  users: User[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

const SkeletonRow = React.memo(function SkeletonRow() {
  return (
    <div
      className="grid items-center px-3"
      style={{
        gridTemplateColumns: '32px 1.8fr 80px 80px 1fr 80px',
        height: '48px',
        borderBottom: '0.5px solid #1E2130',
      }}
    >
      <Skeleton className="w-8 h-8 rounded-full" />
      <div className="pl-2 flex flex-col gap-1.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-2.5 w-32" />
      </div>
      <Skeleton className="h-5 w-14 rounded" />
      <Skeleton className="h-5 w-14 rounded" />
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3 w-10" />
    </div>
  )
})

const UsersTable = React.memo(function UsersTable({ users, isLoading, isError, onRetry }: UsersTableProps) {
  return (
    <div
      className="overflow-hidden"
      style={{ backgroundColor: '#111420', border: '0.5px solid #1E2130', borderRadius: '10px' }}
    >
      <div
        className="grid px-3"
        style={{
          gridTemplateColumns: '32px 1.8fr 80px 80px 1fr 80px',
          height: '34px',
          borderBottom: '0.5px solid #1E2130',
        }}
      >
        {HEADERS.map((h, i) => (
          <div
            key={i}
            className="flex items-center font-mono uppercase"
            style={{ fontSize: '11px', color: '#3D4460', letterSpacing: '0.05em', paddingLeft: i === 1 ? '8px' : undefined }}
          >
            {h}
          </div>
        ))}
      </div>

      {isError ? (
        <EmptyState
          icon={Users}
          title="Failed to load users"
          description="Something went wrong while fetching users."
          action={{ label: 'Retry', onClick: onRetry }}
        />
      ) : isLoading ? (
        Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="No users match your current filter."
        />
      ) : (
        users.map(user => <UserRow key={user.id} user={user} />)
      )}
    </div>
  )
})

export default UsersTable
