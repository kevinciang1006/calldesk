import React from 'react'

type BadgeVariant =
  | 'answered' | 'missed' | 'voicemail' | 'transfer'
  | 'active' | 'inactive'
  | 'admin' | 'agent' | 'viewer'
  | 'online' | 'offline' | 'degraded' | 'unregistered'

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; color: string }> = {
  answered:     { bg: '#0D2E1E', color: '#2DCB8A' },
  missed:       { bg: '#2A1212', color: '#FF5C5C' },
  voicemail:    { bg: '#1A1E30', color: '#6E8FFF' },
  transfer:     { bg: '#261E0E', color: '#E8A03A' },
  active:       { bg: '#0D2E1E', color: '#2DCB8A' },
  inactive:     { bg: '#1E1E1E', color: '#5A6480' },
  admin:        { bg: '#1A1E30', color: '#6E8FFF' },
  agent:        { bg: '#111420', color: '#9098B2' },
  viewer:       { bg: '#111420', color: '#5A6480' },
  online:       { bg: '#0D2E1E', color: '#2DCB8A' },
  offline:      { bg: '#2A1212', color: '#FF5C5C' },
  degraded:     { bg: '#261E0E', color: '#E8A03A' },
  unregistered: { bg: '#1E1E1E', color: '#5A6480' },
}

interface BadgeProps {
  variant: BadgeVariant
  label?: string
}

const Badge = React.memo(function Badge({ variant, label }: BadgeProps) {
  const { bg, color } = VARIANT_STYLES[variant]
  const text = label ?? variant.charAt(0).toUpperCase() + variant.slice(1)
  return (
    <span
      style={{ backgroundColor: bg, color, fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', fontFamily: 'Space Mono, monospace', whiteSpace: 'nowrap' }}
    >
      {text}
    </span>
  )
})

export default Badge
