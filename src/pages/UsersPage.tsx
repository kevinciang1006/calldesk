import React, { useState, useMemo, useCallback } from 'react'
import { useUsers } from '../hooks/useUsers'
import { usePagination } from '../hooks/usePagination'
import UsersTable from '../components/users/UsersTable'
import FilterBar from '../components/ui/FilterBar'
import Pagination from '../components/ui/Pagination'
import Topbar from '../components/layout/Topbar'

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Admin', value: 'admin' },
  { label: 'Agent', value: 'agent' },
  { label: 'Viewer', value: 'viewer' },
]

export default function UsersPage() {
  const { data: users, isLoading, isError, refetch } = useUsers()
  const [roleFilter, setRoleFilter] = useState('all')
  const [search, setSearch] = useState('')

  const allUsers = users ?? []

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return allUsers.filter(u => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
      return true
    })
  }, [allUsers, roleFilter, search])

  const { page, setPage, pageSize, paginate } = usePagination(25, [roleFilter, search])
  const paginated = useMemo(() => paginate(filtered), [paginate, filtered])

  const handleFilter = useCallback((v: string) => setRoleFilter(v), [])
  const handleSearch = useCallback((q: string) => setSearch(q), [])
  const handleRetry = useCallback(() => { void refetch() }, [refetch])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Users" onSearch={handleSearch} />
      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        <FilterBar filters={FILTERS} active={roleFilter} onChange={handleFilter} />
        <div className="overflow-x-auto min-w-0">
          <div style={{ minWidth: '600px' }}>
            <UsersTable users={paginated} isLoading={isLoading} isError={isError} onRetry={handleRetry} />
          </div>
        </div>
        {!isLoading && !isError && (
          <Pagination total={filtered.length} page={page} pageSize={pageSize} onChange={setPage} />
        )}
      </div>
    </div>
  )
}
