'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CheckCheck, Download } from 'lucide-react'
import { customers, receivables as initial } from '@/lib/erp/mock-data'
import { formatCurrency, formatDate } from '@/lib/erp/format'
import { match, type FilterField, type FilterValues } from '@/lib/erp/filters'
import type { Receivable } from '@/lib/erp/types'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/erp/page-header'
import { DataTable, type Column } from '@/components/erp/data-table'
import { EmptyState } from '@/components/erp/states'
import { Status, receivableStatusMeta } from '@/components/erp/status'
import { FilterBar } from '@/components/erp/filters/filter-bar'
import { ConfirmDialog } from '@/components/erp/confirm-dialog'

const statusOptions = Object.values(receivableStatusMeta).map((s) => s.label)

const fields: FilterField[] = [
  { id: 'q', type: 'text', label: 'Buscar', placeholder: 'Título ou documento', primary: true },
  { id: 'status', type: 'multi', label: 'Situação', options: statusOptions, primary: true },
  { id: 'due', type: 'daterange', label: 'Vencimento', primary: true },
  { id: 'customer', type: 'autocomplete', label: 'Cliente', options: [...customers], primary: true },
  { id: 'method', type: 'multi', label: 'Forma de recebimento', options: ['Boleto', 'Pix', 'Cartão', 'Transferência'], group: 'Recebimento' },
  { id: 'amount', type: 'numrange', label: 'Valor', prefix: 'R$', group: 'Recebimento' },
  { id: 'cost', type: 'select', label: 'Centro de custo', options: ['Comercial', 'Industrial', 'Administrativo', 'Logística'], group: 'Contábil' },
]

export function ReceivablesList() {
  const [data, setData] = useState<Receivable[]>(initial)
  const [values, setValues] = useState<FilterValues>({ status: ['Em aberto', 'Vencido'] })
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [settle, setSettle] = useState<string[] | null>(null)

  const rows = useMemo(
    () =>
      data.filter(
        (r) =>
          match.text([r.id, r.document, r.customer], values.q) &&
          match.oneOf(receivableStatusMeta[r.status].label, values.status) &&
          match.date(r.dueDate, values.due) &&
          match.eq(r.customer, values.customer) &&
          match.oneOf(r.method, values.method) &&
          match.num(r.amount, values.amount) &&
          match.eq(r.costCenter, values.cost),
      ),
    [data, values],
  )
  const open = rows.filter((r) => r.status !== 'pago').reduce((s, r) => s + r.amount, 0)
  const overdue = rows.filter((r) => r.status === 'vencido').reduce((s, r) => s + r.amount, 0)

  const columns: Column<Receivable>[] = [
    { id: 'id', header: 'Título', sortValue: (r) => r.id, cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
    { id: 'customer', header: 'Cliente', sortValue: (r) => r.customer, cell: (r) => <div className="flex max-w-60 flex-col"><span className="truncate">{r.customer}</span><span className="text-xs text-muted-foreground">Doc. {r.document}</span></div> },
    { id: 'due', header: 'Vencimento', sortValue: (r) => r.dueDate, cell: (r) => <span className="tabular">{formatDate(r.dueDate)}</span> },
    { id: 'method', header: 'Forma', sortValue: (r) => r.method, cell: (r) => r.method, hideBelow: 'lg' },
    { id: 'cost', header: 'Centro de custo', sortValue: (r) => r.costCenter, cell: (r) => r.costCenter, hideBelow: 'xl' },
    { id: 'status', header: 'Situação', sortValue: (r) => r.status, cell: (r) => <Status tone={receivableStatusMeta[r.status].tone}>{receivableStatusMeta[r.status].label}</Status> },
    { id: 'amount', header: 'Valor', align: 'right', sortValue: (r) => r.amount, cell: (r) => <span className="font-medium">{formatCurrency(r.amount)}</span> },
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <PageHeader
        backHref="/financeiro"
        eyebrow="Financeiro"
        title="Contas a receber"
        description="Títulos por vencimento. A visão inicial mostra apenas títulos em aberto e vencidos."
        actions={<Button variant="outline" onClick={() => toast.success('Remessa bancária gerada')}><Download /> Gerar remessa</Button>}
      />
      <dl className="grid grid-cols-2 overflow-hidden rounded-lg border bg-card sm:grid-cols-3">
        <div className="flex flex-col gap-1 p-4"><dt className="text-xs text-muted-foreground">Em aberto (filtro)</dt><dd className="text-lg font-semibold tabular">{formatCurrency(open)}</dd></div>
        <div className="flex flex-col gap-1 border-l p-4"><dt className="text-xs text-muted-foreground">Vencido</dt><dd className="text-lg font-semibold text-destructive tabular">{formatCurrency(overdue)}</dd></div>
        <div className="col-span-2 flex flex-col gap-1 border-t p-4 sm:col-span-1 sm:border-t-0 sm:border-l"><dt className="text-xs text-muted-foreground">Títulos listados</dt><dd className="text-lg font-semibold tabular">{rows.length}</dd></div>
      </dl>
      <FilterBar model="a" fields={fields} values={values} onValuesChange={setValues} presets={[{ id: 'p1', name: 'Vencidos', values: { status: ['Vencido'] } }, { id: 'p2', name: 'Vencem neste mês', values: { due: { from: '2026-10-01', to: '2026-10-31' } } }]} />
      <DataTable
        caption="Contas a receber"
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        selected={selected}
        onSelectedChange={setSelected}
        defaultSort={{ id: 'due', dir: 'asc' }}
        empty={<EmptyState filtered onClear={() => setValues({})} />}
        bulkActions={(ids) => (
          <Button size="sm" onClick={() => setSettle(ids)}>
            <CheckCheck /> Baixar títulos
          </Button>
        )}
      />
      <ConfirmDialog
        open={settle !== null}
        onOpenChange={(o) => !o && setSettle(null)}
        title={`Baixar ${settle?.length ?? 0} ${settle?.length === 1 ? 'título' : 'títulos'}?`}
        description={`O valor de ${formatCurrency(data.filter((r) => settle?.includes(r.id)).reduce((s, r) => s + r.amount, 0))} será registrado como recebido na data de hoje.`}
        confirmLabel="Confirmar baixa"
        onConfirm={() => {
          if (!settle) return
          setData((d) => d.map((r) => (settle.includes(r.id) ? { ...r, status: 'pago' } : r)))
          toast.success(`${settle.length} ${settle.length === 1 ? 'título baixado' : 'títulos baixados'}`)
          setSelected(new Set())
          setSettle(null)
        }}
      />
    </div>
  )
}
