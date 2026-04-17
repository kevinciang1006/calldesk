import React, { useState, useCallback } from 'react'
import Sidebar from './Sidebar'

interface AppShellProps {
  children: React.ReactNode
}

const AppShell = React.memo(function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('calldesk-sidebar-collapsed') === 'true'
  )

  const toggle = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem('calldesk-sidebar-collapsed', String(next))
      return next
    })
  }, [])

  const sidebarWidth = collapsed ? 56 : 220

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#0D0F14' }}>
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <main
        className="flex flex-col flex-1 overflow-hidden"
        style={{
          marginLeft: `${sidebarWidth}px`,
          transition: 'margin-left 250ms ease',
        }}
      >
        {children}
      </main>
    </div>
  )
})

export default AppShell
