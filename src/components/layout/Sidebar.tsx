import React from 'react'
import { NavLink } from 'react-router-dom'
import { PhoneCall, Clock, Users, LayoutGrid, ChevronLeft, ChevronRight } from 'lucide-react'

interface NavItem {
  to: string
  icon: React.ComponentType<{ size?: number }>
  label: string
}

const NAV_ITEMS: NavItem[] = [
  { to: '/',        icon: PhoneCall,   label: 'Call Logs' },
  { to: '/recent',  icon: Clock,       label: 'Recent' },
  { to: '/users',   icon: Users,       label: 'Users' },
  { to: '/devices', icon: LayoutGrid,  label: 'Devices' },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

const Sidebar = React.memo(function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const width = collapsed ? 56 : 220

  return (
    <aside
      className="fixed left-0 top-0 h-full flex flex-col z-10 overflow-hidden"
      style={{
        width: `${width}px`,
        backgroundColor: '#080A0F',
        borderRight: '0.5px solid #1E2130',
        transition: 'width 250ms ease',
      }}
    >
      {/* Logo / brand */}
      <div
        className="flex items-center shrink-0"
        style={{
          height: '52px',
          padding: collapsed ? '0' : '0 14px',
          justifyContent: collapsed ? 'center' : 'flex-start',
          borderBottom: '0.5px solid #1E2130',
          gap: '10px',
          transition: 'padding 250ms ease',
        }}
      >
        <div
          className="flex items-center justify-center rounded-lg font-mono font-bold text-white shrink-0"
          style={{ width: '28px', height: '28px', backgroundColor: '#3D6BFF', fontSize: '11px' }}
        >
          Rv
        </div>
        <span
          className="font-mono font-bold"
          style={{
            fontSize: '13px',
            color: '#E8EAF0',
            opacity: collapsed ? 0 : 1,
            width: collapsed ? 0 : 'auto',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            transition: 'opacity 200ms ease',
            letterSpacing: '0.04em',
          }}
        >
          CallDesk
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 flex-1 overflow-hidden py-3" style={{ padding: collapsed ? '12px 10px' : '12px 8px' }}>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              height: '36px',
              borderRadius: '8px',
              padding: collapsed ? '0' : '0 10px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              backgroundColor: isActive ? '#1A1F2E' : 'transparent',
              color: isActive ? '#E8EAF0' : '#5A6480',
              boxShadow: isActive && !collapsed ? 'inset 2px 0 0 #3D6BFF' : 'none',
              textDecoration: 'none',
              transition: 'background-color 150ms ease, color 150ms ease, box-shadow 150ms ease',
              flexShrink: 0,
            })}
          >
            <Icon size={16} />
            <span
              style={{
                fontSize: '13px',
                fontWeight: 500,
                fontFamily: 'DM Sans, sans-serif',
                opacity: collapsed ? 0 : 1,
                width: collapsed ? 0 : 'auto',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                transition: 'opacity 200ms ease',
              }}
            >
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="flex items-center cursor-pointer shrink-0"
        style={{
          height: '44px',
          padding: collapsed ? '0' : '0 14px',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: '10px',
          backgroundColor: 'transparent',
          border: 'none',
          borderTop: '0.5px solid #1E2130',
          color: '#3D4460',
          cursor: 'pointer',
          width: '100%',
          transition: 'padding 250ms ease, color 150ms ease',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#9098B2' }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#3D4460' }}
      >
        {collapsed
          ? <ChevronRight size={16} />
          : <ChevronLeft size={16} />
        }
        <span
          style={{
            fontSize: '12px',
            fontFamily: 'DM Sans, sans-serif',
            opacity: collapsed ? 0 : 1,
            width: collapsed ? 0 : 'auto',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            transition: 'opacity 200ms ease',
          }}
        >
          Collapse
        </span>
      </button>
    </aside>
  )
})

export default Sidebar
