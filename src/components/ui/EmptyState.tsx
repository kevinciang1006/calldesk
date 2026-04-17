import React from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

const EmptyState = React.memo(function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 gap-3">
      <Icon size={32} style={{ color: '#5A6480' }} />
      <p style={{ color: '#E8EAF0', fontSize: '14px', fontWeight: 500 }}>{title}</p>
      <p style={{ color: '#5A6480', fontSize: '13px' }}>{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 cursor-pointer rounded-md px-4 py-1.5 text-sm font-medium"
          style={{ backgroundColor: '#1A1F2E', color: '#3D6BFF', border: '0.5px solid #2A2F42' }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
})

export default EmptyState
