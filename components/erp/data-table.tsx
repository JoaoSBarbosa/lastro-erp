'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ErrorState } from './states'

export type Column<T> = {
  id: string
  header: string
  cell: (row: T) => React.ReactNode
  sortValue?: (row: T) => string | number
  align?: 'left' | 'right'
  className?: string
  hideBelow?: 'sm' | 'md' | 'lg' | 'xl'
}

type SortState = { id: string; dir: 'asc' | 'desc' } | null

const hideClass = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' }

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  loading,
  error,
  onRetry,
  empty,
  selectable = true,
  selected,
  onSelectedChange,
  bulkActions,
  rowActions,
  onRowClick,
  defaultSort = null,
  pageSizeOptions = [10, 20, 50],
  caption,
}: {
  rows: T[]
  columns: Column<T>[]
  getRowId: (row: T) => string
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  empty?: React.ReactNode
  selectable?: boolean
  selected: Set<string>
  onSelectedChange: (next: Set<string>) => void
  bulkActions?: (ids: string[]) => React.ReactNode
  rowActions?: (row: T) => React.ReactNode
  onRowClick?: (row: T) => void
  defaultSort?: SortState
  pageSizeOptions?: number[]
  caption: string
}) {
  const [sort, setSort] = useState<SortState>(defaultSort)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(pageSizeOptions[0])

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.id === sort.id)
    if (!col?.sortValue) return rows
    const factor = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const va = col.sortValue!(a)
      const vb = col.sortValue!(b)
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor
      return String(va).localeCompare(String(vb), 'pt-BR') * factor
    })
  }, [rows, columns, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const pageIds = pageRows.map(getRowId)
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id))
  const someOnPage = pageIds.some((id) => selected.has(id))

  const toggleSort = (id: string) => {
    setSort((s) => (s?.id !== id ? { id, dir: 'asc' } : s.dir === 'asc' ? { id, dir: 'desc' } : null))
  }

  const togglePage = () => {
    const next = new Set(selected)
    if (allOnPage) pageIds.forEach((id) => next.delete(id))
    else pageIds.forEach((id) => next.add(id))
    onSelectedChange(next)
  }

  const toggleRow = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectedChange(next)
  }

  const colSpan = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)
  const showEmpty = !loading && !error && rows.length === 0

  return (
    <div className="relative overflow-hidden rounded-lg border bg-card">
      <AnimatePresence>
        {selected.size > 0 && bulkActions && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-x-0 top-0 z-10 flex h-10 items-center gap-3 border-b bg-accent px-3 text-sm text-accent-foreground"
            role="region"
            aria-label="Ações em lote"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onSelectedChange(new Set())}
              aria-label="Limpar seleção"
              className="text-accent-foreground hover:bg-primary/10"
            >
              <X />
            </Button>
            <span className="font-medium tabular" aria-live="polite">
              {selected.size} {selected.size === 1 ? 'selecionado' : 'selecionados'}
            </span>
            {selected.size < rows.length && (
              <button
                type="button"
                className="text-xs underline underline-offset-2 hover:no-underline"
                onClick={() => onSelectedChange(new Set(rows.map(getRowId)))}
              >
                Selecionar todos os {rows.length}
              </button>
            )}
            <div className="ml-auto flex items-center gap-1.5">{bulkActions([...selected])}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="h-10 border-b bg-muted/50 text-left">
              {selectable && (
                <th scope="col" className="w-10 pl-3">
                  <Checkbox
                    checked={allOnPage}
                    indeterminate={!allOnPage && someOnPage}
                    onCheckedChange={togglePage}
                    aria-label="Selecionar registros da página"
                    disabled={loading || pageRows.length === 0}
                  />
                </th>
              )}
              {columns.map((col) => {
                const active = sort?.id === col.id
                const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={col.sortValue ? ariaSort : undefined}
                    className={cn(
                      'px-3 text-xs font-medium whitespace-nowrap text-muted-foreground',
                      col.align === 'right' && 'text-right',
                      col.hideBelow && hideClass[col.hideBelow],
                      col.className,
                    )}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.id)}
                        className={cn(
                          'group inline-flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
                          active && 'text-foreground',
                          col.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        {col.header}
                        {active ? (
                          sort.dir === 'asc' ? (
                            <ArrowUp className="size-3" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3 opacity-0 transition-opacity group-hover:opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                )
              })}
              {rowActions && (
                <th scope="col" className="w-12">
                  <span className="sr-only">Ações</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: Math.min(pageSize, 8) }, (_, i) => (
                <tr key={i} className="h-11 border-b last:border-0">
                  {selectable && (
                    <td className="pl-3">
                      <Skeleton className="size-4 rounded" />
                    </td>
                  )}
                  {columns.map((col, j) => (
                    <td key={col.id} className={cn('px-3', col.hideBelow && hideClass[col.hideBelow])}>
                      <Skeleton
                        className={cn('h-3.5', col.align === 'right' && 'ml-auto')}
                        style={{ width: `${45 + ((i * 7 + j * 13) % 45)}%` }}
                      />
                    </td>
                  ))}
                  {rowActions && <td />}
                </tr>
              ))}
            {error && !loading && (
              <tr>
                <td colSpan={colSpan}>
                  <ErrorState onRetry={onRetry} />
                </td>
              </tr>
            )}
            {showEmpty && (
              <tr>
                <td colSpan={colSpan}>{empty}</td>
              </tr>
            )}
            {!loading &&
              !error &&
              pageRows.map((row) => {
                const id = getRowId(row)
                const isSelected = selected.has(id)
                return (
                  <tr
                    key={id}
                    data-selected={isSelected || undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'h-11 border-b transition-colors last:border-0 hover:bg-muted/50',
                      onRowClick && 'cursor-pointer',
                      isSelected && 'bg-accent/60 hover:bg-accent/80',
                    )}
                  >
                    {selectable && (
                      <td className="pl-3" onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={isSelected} onCheckedChange={() => toggleRow(id)} aria-label={`Selecionar ${id}`} />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={cn(
                          'px-3 whitespace-nowrap',
                          col.align === 'right' && 'text-right tabular',
                          col.hideBelow && hideClass[col.hideBelow],
                          col.className,
                        )}
                      >
                        {col.cell(row)}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="pr-2 text-right" onClick={(e) => e.stopPropagation()}>
                        {rowActions(row)}
                      </td>
                    )}
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      {!error && rows.length > 0 && (
        <div className="flex flex-col gap-3 border-t px-3 py-2.5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular" aria-live="polite">
            {loading ? (
              'Carregando…'
            ) : (
              <>
                {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sorted.length)} de {sorted.length}
              </>
            )}
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline">Por página</span>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(Number(v))
                  setPage(1)
                }}
              >
                <SelectTrigger size="sm" className="w-18" aria-label="Registros por página">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <nav className="flex items-center gap-1" aria-label="Paginação">
              <Button variant="ghost" size="icon-sm" onClick={() => setPage(1)} disabled={currentPage === 1} aria-label="Primeira página">
                <ChevronsLeft />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Página anterior">
                <ChevronLeft />
              </Button>
              <span className="min-w-16 text-center tabular text-foreground">
                {currentPage} / {pageCount}
              </span>
              <Button variant="ghost" size="icon-sm" onClick={() => setPage(currentPage + 1)} disabled={currentPage === pageCount} aria-label="Próxima página">
                <ChevronRight />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => setPage(pageCount)} disabled={currentPage === pageCount} aria-label="Última página">
                <ChevronsRight />
              </Button>
            </nav>
          </div>
        </div>
      )}
    </div>
  )
}
