import { useState, useCallback, useEffect } from 'react'

export function usePagination(pageSize = 25, resetDeps?: unknown[]) {
  const [page, setPage] = useState(1)

  useEffect(() => {
    setPage(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps ?? [])

  const paginate = useCallback(<T>(items: T[]): T[] => {
    const start = (page - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [page, pageSize])

  return { page, setPage, pageSize, paginate }
}
