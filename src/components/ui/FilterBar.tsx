import React, { useCallback } from 'react'

interface FilterOption {
  label: string
  value: string
}

interface FilterBarProps {
  filters: FilterOption[]
  active: string
  onChange: (v: string) => void
}

const FilterBar = React.memo(function FilterBar({ filters, active, onChange }: FilterBarProps) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {filters.map(f => (
        <FilterPill key={f.value} label={f.label} value={f.value} active={active === f.value} onChange={onChange} />
      ))}
    </div>
  )
})

const FilterPill = React.memo(function FilterPill({ label, value, active, onChange }: { label: string; value: string; active: boolean; onChange: (v: string) => void }) {
  const handleClick = useCallback(() => onChange(value), [onChange, value])
  return (
    <button
      onClick={handleClick}
      className="cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors"
      style={active
        ? { backgroundColor: '#1A1F2E', border: '0.5px solid #3D6BFF', color: '#3D6BFF' }
        : { backgroundColor: 'transparent', border: '0.5px solid #2A2F42', color: '#9098B2' }
      }
    >
      {label}
    </button>
  )
})

export default FilterBar
