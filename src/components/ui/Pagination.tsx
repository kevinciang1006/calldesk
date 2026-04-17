import React, { useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  total: number
  page: number
  pageSize: number
  onChange: (p: number) => void
}

const Pagination = React.memo(function Pagination({ total, page, pageSize, onChange }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  const prev = useCallback(() => onChange(page - 1), [onChange, page])
  const next = useCallback(() => onChange(page + 1), [onChange, page])

  const getPages = (): (number | '...')[] => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages: (number | '...')[] = []
    if (page <= 3) {
      pages.push(1, 2, 3, 4, '...', totalPages)
    } else if (page >= totalPages - 2) {
      pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push(1, '...', page - 1, page, page + 1, '...', totalPages)
    }
    return pages
  }

  if (total === 0) return null

  return (
    <div className="flex items-center justify-between px-1" style={{ color: '#9098B2', fontSize: '12px' }}>
      <span>Showing {start}–{end} of {total}</span>
      <div className="flex items-center gap-1">
        <NavButton onClick={prev} disabled={page === 1}><ChevronLeft size={14} /></NavButton>
        {getPages().map((p, i) =>
          p === '...'
            ? <span key={`e${i}`} className="px-1">…</span>
            : <PageButton key={p} page={p as number} current={page} onChange={onChange} />
        )}
        <NavButton onClick={next} disabled={page === totalPages}><ChevronRight size={14} /></NavButton>
      </div>
    </div>
  )
})

const NavButton = React.memo(function NavButton({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded p-1 transition-colors disabled:opacity-30 disabled:cursor-default"
      style={{ border: '0.5px solid #2A2F42', backgroundColor: 'transparent', color: '#9098B2' }}
    >
      {children}
    </button>
  )
})

const PageButton = React.memo(function PageButton({ page, current, onChange }: { page: number; current: number; onChange: (p: number) => void }) {
  const handleClick = useCallback(() => onChange(page), [onChange, page])
  const isActive = page === current
  return (
    <button
      onClick={handleClick}
      className="cursor-pointer rounded px-2 py-0.5 min-w-[28px] transition-colors"
      style={isActive
        ? { backgroundColor: '#1A1F2E', border: '0.5px solid #3D6BFF', color: '#3D6BFF' }
        : { backgroundColor: 'transparent', border: '0.5px solid #2A2F42', color: '#9098B2' }
      }
    >
      {page}
    </button>
  )
})

export default Pagination
