import React from 'react'
import type { User } from '../../types/user'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import { formatTimestamp } from '../../lib/utils'

interface UserRowProps {
  user: User
}

function areEqual(prev: UserRowProps, next: UserRowProps) {
  return prev.user.id === next.user.id
}

const UserRow = React.memo(function UserRow({ user }: UserRowProps) {
  return (
    <div
      className="grid items-center px-3"
      style={{
        gridTemplateColumns: '32px 1.8fr 80px 80px 1fr 80px',
        height: '48px',
        borderBottom: '0.5px solid #1E2130',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#151A28')}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <Avatar name={user.name} size="sm" />
      <div className="pl-2 min-w-0">
        <div className="truncate" style={{ color: '#E8EAF0', fontSize: '13px', fontWeight: 500 }}>{user.name}</div>
        <div className="truncate" style={{ color: '#5A6480', fontSize: '11px' }}>{user.email}</div>
      </div>
      <div><Badge variant={user.role} /></div>
      <div><Badge variant={user.status} /></div>
      <div style={{ color: '#9098B2', fontSize: '11px' }}>{formatTimestamp(user.lastActive)}</div>
      <div className="font-mono" style={{ color: '#9098B2', fontSize: '12px' }}>{user.callCount.toLocaleString()}</div>
    </div>
  )
}, areEqual)

export default UserRow
