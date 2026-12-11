'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Copy, Download, Eye, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { customers, sellers } from '@/lib/erp/mock-data'
import { formatCurrency, formatDate } from '@/lib/erp/format'
import { match, type FilterField, type FilterPreset, type FilterValues } from '@/lib/erp/filters'
import type { Order } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PageHeader } from '@/components/erp/page-header'
import { DataTable, type Column } from '@/components/erp/data-table'
import { EmptyState } from '@/components/erp/states'
import { Status, orderStatusMeta } from '@/components/erp/status'
import { ConfirmDialog } from '@/components/erp/confirm-dialog'
import { FilterBar, type FilterModel } from '@/components/erp/filters/filter-bar'

const statusLabels = Object.fromEntries(Object.entries(orderStatusMeta).map(([k, v]) => [v.label, k]))
const statesByRegion: Record<string, string[]> = {
  Sul: ['PR', 'RS', 'SC'],
  Sudeste: ['ES', 'MG', 'RJ', 'SP'],
  'Centro-Oeste': ['DF', 'GO', 'MS', 'MT'],
  Nordeste: ['BA', 'CE', 'PE', 'RN'],
  Norte: ['AM', 'PA', 'TO'],
}

const fields: FilterField[] = [
  { id: 'q', type: 'text', label: 'Buscar', placeholder: 'Pedido ou cliente', primary: true },
  { id: 'status', type: 'multi', label: 'Status', options: Object.keys(statusLabels), primary: true },
  { id: 'issued', type: 'daterange', label: 'Emissão', primary: true },
  { id: 'channel', type: 'select', label: 'Canal', options: ['Loja física', 'E-commerce', 'Representante', 'Marketplace'], primary: true },
  { id: 'customer', type: 'autocomplete', label: 'Cliente', options: [...customers], group: 'Comercial', placeholder: 'Nome do cliente' },
  { id: 'seller', type: 'select', label: 'Vendedor', options: [...sellers], group: 'Comercial' },
  { id: 'payment', type: 'multi', label: 'Forma de pagamento', options: ['Boleto', 'Pix', 'Cartão', 'Faturado 30d'], group: 'Comercial' },
  { id: 'total', type: 'numrange', label: 'Valor total', prefix: 'R$', group: 'Valores' },
  { id: 'region', type: 'select', label: 'Região', options: Object.keys(statesByRegion), group: 'Localização' },
  { id: 'state', type: 'dependent', label: 'UF', dependsOn: 'region', optionsFor: (r) => (r ? statesByRegion[r] ?? [] : []), group: 'Localização' },
]

const presets: FilterPreset[] = [
  { id: 'p1', name: 'Aguardando faturamento', values: { status: ['Aprovado'] } },
  { id: 'p2', name: 'Pedidos acima de R$ 20 mil', values: { total: { from: '20000' } } },
  { id: 'p3', name: 'E-commerce — Sudeste', values: { channel: 'E-commerce', region: 'Sudeste' } },
]

const models: { id: FilterModel; label: string; hint: string }[] = [
  { id: 'a', label: 'A · Expansão', hint: 'Filtros extras expandem abaixo, aplicados na hora' },
  { id: 'b', label: 'B · Modal', hint: 'Filtros extras em modal agrupado, com botão Aplicar' },
  { id: 'c', label: 'C · Painel', hint: 'Todos os filtros em painel lateral, com botão Aplicar' },
]

export function OrdersList({ initialModel = 'a' }: { initialModel?: FilterModel }) {
  const router = useRouter()
  const { orders, deleteOrders, saveOrder } = useErp()
  const [model, setModel] = useState<FilterModel>(initialModel)
  const [values, setValues] = useState<FilterValues>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [toDelete, setToDelete] = useState<string[] | null>(null)
  const [simulate, setSimulate] = useState<'none' | 'loading' | 'error'>('none')

  const rows = useMemo(
    () =>
      orders.filter(
        (o) =>
          match.text([o.id, o.customer], values.q) &&
          match.oneOf(orderStatusMeta[o.status].label, values.status) &&
          match.date(o.issuedAt, values.issued) &&
          match.eq(o.channel, values.channel) &&
          match.eq(o.customer, values.customer) &&
          match.eq(o.seller, values.seller) &&
          match.oneOf(o.payment, values.payment) &&
          match.num(o.total, values.total) &&
          match.eq(o.region, values.region) &&
          match.eq(o.state, values.state),
      ),
    [orders, values],
  )
  const sum = rows.reduce((s, o) => s + (o.status === 'cancelado' ? 0 : o.total), 0)

  const columns: Column<Order>[] = [
    {
      id: 'id',
      header: 'Pedido',
      sortValue: (o) => o.id,
      cell: (o) => (
        <Link href={`/vendas/pedidos/${o.id}`} onClick={(e) => e.stopPropagation()} className="font-mono text-xs font-medium hover:underline">
          {o.id}
        </Link>
      ),
    },
    {
      id: 'customer',
      header: 'Cliente',
      sortValue: (o) => o.customer,
      cell: (o) => (
        <div className="flex max-w-60 flex-col">
          <span className="truncate">{o.customer}</span>
          <span className="text-xs text-muted-foreground">{o.state} · {o.region}</span>
        </div>
      ),
    },
    { id: 'issued', header: 'Emissão', sortValue: (o) => o.issuedAt, cell: (o) => <span className="tabular text-muted-foreground">{formatDate(o.issuedAt)}</span>, hideBelow: 'md' },
    { id: 'channel', header: 'Canal', sortValue: (o) => o.channel, cell: (o) => o.channel, hideBelow: 'lg' },
    { id: 'seller', header: 'Vendedor', sortValue: (o) => o.seller, cell: (o) => o.seller, hideBelow: 'xl' },
    { id: 'status', header: 'Status', sortValue: (o) => o.status, cell: (o) => <Status tone={orderStatusMeta[o.status].tone}>{orderStatusMeta[o.status].label}</Status> },
    { id: 'total', header: 'Total', align: 'right', sortValue: (o) => o.total, cell: (o) => <span className={cn('font-medium', o.status === 'cancelado' && 'text-muted-foreground line-through')}>{formatCurrency(o.total)}</span> },
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <PageHeader
        backHref="/vendas"
        eyebrow="Vendas"
        title="Pedidos de venda"
        description="Acompanhe pedidos do rascunho à entrega. Clique em uma linha para ver os detalhes."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Exportação iniciada', { description: `${rows.length} pedidos serão exportados em CSV.` })}>
              <Download /> Exportar
            </Button>
            <Button render={<Link href="/vendas/pedidos/novo" />}>
              <Plus /> Novo pedido
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 rounded-lg border border-dashed bg-muted/40 p-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-0.5">
          <p className="text-xs font-semibold">Comparar modelos de filtro</p>
          <p className="text-xs text-muted-foreground">{models.find((m) => m.id === model)?.hint}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label="Modelo de filtro" className="inline-flex rounded-lg border bg-card p-0.5">
            {models.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={model === m.id}
                onClick={() => setModel(m.id)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  model === m.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div role="radiogroup" aria-label="Simular estado" className="inline-flex rounded-lg border bg-card p-0.5">
            {(['none', 'loading', 'error'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={simulate === s}
                onClick={() => setSimulate(s)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  simulate === s ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {s === 'none' ? 'Normal' : s === 'loading' ? 'Carregando' : 'Erro'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <FilterBar key={model} model={model} fields={fields} values={values} onValuesChange={setValues} presets={presets} />

      <div className="flex items-baseline justify-between text-sm">
        <p className="text-muted-foreground" aria-live="polite">
          <span className="font-medium text-foreground tabular">{rows.length}</span> {rows.length === 1 ? 'pedido' : 'pedidos'}
        </p>
        <p className="text-muted-foreground">
          Total válido: <span className="font-semibold text-foreground tabular">{formatCurrency(sum)}</span>
        </p>
      </div>

      <DataTable
        caption="Pedidos de venda"
        rows={rows}
        columns={columns}
        getRowId={(o) => o.id}
        loading={simulate === 'loading'}
        error={simulate === 'error'}
        onRetry={() => setSimulate('none')}
        selected={selected}
        onSelectedChange={setSelected}
        defaultSort={{ id: 'issued', dir: 'desc' }}
        onRowClick={(o) => router.push(`/vendas/pedidos/${o.id}`)}
        empty={
          orders.length === 0 ? (
            <EmptyState title="Nenhum pedido emitido" description="Comece emitindo o primeiro pedido de venda." action={<Button render={<Link href="/vendas/pedidos/novo" />}><Plus /> Novo pedido</Button>} />
          ) : (
            <EmptyState filtered onClear={() => setValues({})} />
          )
        }
        bulkActions={(ids) => (
          <>
            <Button size="sm" variant="outline" className="bg-card" onClick={() => toast.success(`${ids.length} pedidos exportados`)}>
              <Download /> Exportar
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setToDelete(ids)}>
              <Trash2 /> Excluir
            </Button>
          </>
        )}
        rowActions={(o) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Ações do pedido ${o.id}`} />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => router.push(`/vendas/pedidos/${o.id}`)}><Eye /> Visualizar</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/vendas/pedidos/${o.id}/editar`)}><Pencil /> Editar</DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  const copy = { ...o, id: `PV-${10481 + orders.length}`, status: 'rascunho' as const, issuedAt: new Date().toISOString() }
                  saveOrder(copy)
                  toast.success('Pedido duplicado', { description: `${copy.id} criado como rascunho.` })
                }}
              >
                <Copy /> Duplicar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setToDelete([o.id])}><Trash2 /> Excluir</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={toDelete?.length === 1 ? `Excluir o pedido ${toDelete[0]}?` : `Excluir ${toDelete?.length} pedidos?`}
        description="Esta ação não pode ser desfeita. Pedidos faturados devem ser cancelados pelo módulo Fiscal."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          deleteOrders(toDelete)
          setSelected(new Set())
          toast.success(toDelete.length === 1 ? 'Pedido excluído' : `${toDelete.length} pedidos excluídos`)
          setToDelete(null)
        }}
      />
    </div>
  )
}
