import React from 'react'

interface TopbarProps {
  title: string
  onSearch?: (q: string) => void
  actions?: React.ReactNode
}

const Topbar = React.memo(function Topbar({ title, onSearch, actions }: TopbarProps) {
  return (
    <header
      className="flex items-center justify-between px-5 shrink-0"
      style={{ height: '52px', borderBottom: '0.5px solid #1E2130', backgroundColor: '#0D0F14' }}
    >
      <h1
        className="font-mono uppercase tracking-widest"
        style={{ fontSize: '12px', color: '#E8EAF0', letterSpacing: '0.08em' }}
      >
        {title}
      </h1>
      <div className="flex items-center gap-2">
        {onSearch && (
          <input
            type="text"
            placeholder="Search..."
            onChange={e => onSearch(e.target.value)}
            className="outline-none rounded-md px-3 py-1.5"
            style={{
              width: '160px', backgroundColor: '#111420',
              border: '0.5px solid #2A2F42', color: '#E8EAF0',
              fontSize: '12px', fontFamily: 'DM Sans, sans-serif',
            }}
          />
        )}
        {actions}
      </div>
    </header>
  )
})

export default Topbar
