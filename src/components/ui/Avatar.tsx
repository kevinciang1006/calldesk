import React from 'react'
import { getInitials, hashColor } from '../../lib/utils'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md'
}

const Avatar = React.memo(function Avatar({ name, size = 'md' }: AvatarProps) {
  const { bg, text } = hashColor(name)
  const px = size === 'sm' ? '24px' : '32px'
  const fontSize = size === 'sm' ? '9px' : '11px'
  return (
    <div
      style={{ width: px, height: px, backgroundColor: bg, color: text, fontSize, minWidth: px }}
      className="rounded-full flex items-center justify-center font-bold font-mono"
    >
      {getInitials(name)}
    </div>
  )
})

export default Avatar
