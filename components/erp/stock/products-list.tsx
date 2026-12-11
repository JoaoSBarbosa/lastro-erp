'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Download, PackagePlus } from 'lucide-react'
import { categories, products, warehouses } from '@/lib/erp/mock-data'
import { formatCurrency, formatDate, formatNumber } from '@/lib/erp/format'
import { match, type FilterField, type FilterValues } from '@/lib/erp/filters'
import type { Product } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/erp/page-header'
import { DataTable, type Column } from '@/components/erp/data-table'
import { EmptyState } from '@/components/erp/states'
import { Status } from '@/components/erp/status'
import { FilterBar } from '@/components/erp/filters/filter-bar'

const fields: FilterField[] = [
  { id: 'q', type: 'text', label: 'Buscar', placeholder: 'SKU ou descrição', primary: true },
  { id: 'category', type: 'select', label: 'Categoria', options: Object.keys(categories), primary: true },
  { id: 'subcategory', type: 'dependent', label: 'Subcategoria', dependsOn: 'category', optionsFor: (c) => (c ? categories[c] ?? [] : []), primary: true },
  { id: 'warehouse', type: 'multi', label: 'Depósito', options: [...warehouses], primary: true },
  { id: 'stockLevel', type: 'select', label: 'Nível de estoque', options: ['Abaixo do mínimo', 'Zerado', 'Adequado'], group: 'Estoque' },
  { id: 'price', type: 'numrange', label: 'Preço de venda', prefix: 'R$', group: 'Valores' },
  { id: 'status', type: 'select', label: 'Situação', options: ['Ativo', 'Inativo'], group: 'Cadastro' },
  { id: 'updated', type: 'daterange', label: 'Última atualização', group: 'Cadastro' },
]

function stockLevel(p: Product) {
  if (p.stock === 0) return 'Zerado'
  if (p.stock < p.minStock) return 'Abaixo do mínimo'
  return 'Adequado'
}

export function ProductsList() {
  const [values, setValues] = useState<FilterValues>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const rows = useMemo(
    () =>
      products.filter(
        (p) =>
          match.text([p.sku, p.name], values.q) &&
          match.eq(p.category, values.category) &&
          match.eq(p.subcategory, values.subcategory) &&
          match.oneOf(p.warehouse, values.warehouse) &&
          match.eq(stockLevel(p), values.stockLevel) &&
          match.num(p.price, values.price) &&
          match.eq(p.status === 'ativo' ? 'Ativo' : 'Inativo', values.status) &&
          match.date(p.updatedAt, values.updated),
      ),
    [values],
  )

  const columns: Column<Product>[] = [
    { id: 'sku', header: 'SKU', sortValue: (p) => p.sku, cell: (p) => <span className="font-mono text-xs">{p.sku}</span> },
    {
      id: 'name',
      header: 'Produto',
      sortValue: (p) => p.name,
      cell: (p) => (
        <div className="flex max-w-72 flex-col">
          <span className="truncate">{p.name}</span>
          <span className="text-xs text-muted-foreground">{p.category} › {p.subcategory}</span>
        </div>
      ),
    },
    { id: 'warehouse', header: 'Depósito', sortValue: (p) => p.warehouse, cell: (p) => p.warehouse, hideBelow: 'lg' },
    {
      id: 'stock',
      header: 'Saldo',
      align: 'right',
      sortValue: (p) => p.stock,
      cell: (p) => {
        const level = stockLevel(p)
        return (
          <div className="flex flex-col items-end">
            <span className={cn('font-medium', level !== 'Adequado' && 'text-destructive')}>{formatNumber(p.stock)}</span>
            <span className="text-xs text-muted-foreground">mín. {formatNumber(p.minStock)}</span>
          </div>
        )
      },
    },
    { id: 'price', header: 'Preço', align: 'right', sortValue: (p) => p.price, cell: (p) => formatCurrency(p.price), hideBelow: 'sm' },
    { id: 'updated', header: 'Atualizado', sortValue: (p) => p.updatedAt, cell: (p) => <span className="tabular text-muted-foreground">{formatDate(p.updatedAt)}</span>, hideBelow: 'xl' },
    { id: 'status', header: 'Situação', sortValue: (p) => p.status, cell: (p) => <Status tone={p.status === 'ativo' ? 'success' : 'neutral'}>{p.status === 'ativo' ? 'Ativo' : 'Inativo'}</Status>, hideBelow: 'md' },
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <PageHeader
        backHref="/estoque"
        eyebrow="Estoque"
        title="Produtos"
        description="Posição de saldo por depósito, com destaque para itens abaixo do estoque mínimo."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Exportação iniciada')}><Download /> Exportar</Button>
            <Button onClick={() => toast('Cadastro de produto', { description: 'Formulário de referência disponível em Vendas › Novo pedido.' })}><PackagePlus /> Novo produto</Button>
          </>
        }
      />
      <FilterBar model="a" fields={fields} values={values} onValuesChange={setValues} presets={[{ id: 'p1', name: 'Abaixo do mínimo', values: { stockLevel: 'Abaixo do mínimo' } }, { id: 'p2', name: 'Ferragens — CD Campinas', values: { category: 'Ferragens', warehouse: ['CD Campinas'] } }]} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        <span className="font-medium text-foreground tabular">{rows.length}</span> produtos · {rows.filter((p) => stockLevel(p) !== 'Adequado').length} precisam de reposição
      </p>
      <DataTable
        caption="Produtos em estoque"
        rows={rows}
        columns={columns}
        getRowId={(p) => p.sku}
        selected={selected}
        onSelectedChange={setSelected}
        empty={<EmptyState filtered onClear={() => setValues({})} />}
        bulkActions={(ids) => (
          <Button size="sm" variant="outline" className="bg-card" onClick={() => { toast.success(`Solicitação de compra gerada para ${ids.length} itens`); setSelected(new Set()) }}>
            Gerar solicitação de compra
          </Button>
        )}
      />
    </div>
  )
}
