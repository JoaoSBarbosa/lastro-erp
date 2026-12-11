'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Download, Plus, Search } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { customers, REFERENCE_DATE } from '@/lib/erp/mock-data'
import { formatCurrency, formatDate } from '@/lib/erp/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/erp/page-header'
import { DataTable, type Column } from '@/components/erp/data-table'
import { EmptyState } from '@/components/erp/states'
import { Status } from '@/components/erp/status'

type Row = { id: string; ref: string; party: string; date: string; amount: number; done: boolean }

function buildRows(seed: string, prefix: string): Row[] {
  let h = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0)
  return Array.from({ length: 26 }, (_, i) => {
    h = (h * 9301 + 49297) % 233280
    const d = new Date(REFERENCE_DATE)
    d.setDate(d.getDate() - i * 2)
    return {
      id: `${prefix}-${(3000 + i * 7 + (h % 5)).toString()}`,
      ref: `${prefix}-${(3000 + i * 7 + (h % 5)).toString()}`,
      party: customers[h % customers.length],
      date: d.toISOString(),
      amount: 800 + (h % 48000),
      done: h % 3 !== 0,
    }
  })
}

export function SubmoduleView({ moduleSlug, subSlug }: { moduleSlug: string; subSlug: string }) {
  const { modules } = useErp()
  const mod = modules.find((m) => m.slug === moduleSlug)
  const sub = mod?.submodules.find((s) => s.slug === subSlug)
  const prefix = (sub?.name ?? 'RG').slice(0, 2).toUpperCase()
  const rows = useMemo(() => buildRows(`${moduleSlug}/${subSlug}`, prefix), [moduleSlug, subSlug, prefix])
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const filtered = rows.filter((r) => !q || `${r.ref} ${r.party}`.toLowerCase().includes(q.toLowerCase()))

  if (!mod || !sub) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState />
        <p className="pb-8 text-center text-sm text-muted-foreground">
          Submódulo não encontrado.{' '}
          <Link href="/modulos" className="font-medium text-primary hover:underline">Voltar aos módulos</Link>
        </p>
      </div>
    )
  }

  const columns: Column<Row>[] = [
    { id: 'ref', header: 'Código', cell: (r) => <span className="font-mono text-xs">{r.ref}</span>, sortValue: (r) => r.ref },
    { id: 'party', header: 'Parceiro', cell: (r) => r.party, sortValue: (r) => r.party },
    { id: 'date', header: 'Data', cell: (r) => <span className="tabular text-muted-foreground">{formatDate(r.date)}</span>, sortValue: (r) => r.date, hideBelow: 'sm' },
    { id: 'status', header: 'Situação', cell: (r) => <Status tone={r.done ? 'success' : 'warning'}>{r.done ? 'Concluído' : 'Pendente'}</Status>, sortValue: (r) => Number(r.done) },
    { id: 'amount', header: 'Valor', align: 'right', cell: (r) => formatCurrency(r.amount), sortValue: (r) => r.amount },
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <PageHeader
        backHref={`/${mod.slug}`}
        eyebrow={mod.name}
        title={sub.name}
        description={sub.description}
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Exportação iniciada', { description: 'O arquivo CSV ficará disponível em instantes.' })}>
              <Download /> Exportar
            </Button>
            <Button onClick={() => toast('Formulário de exemplo', { description: 'Veja o cadastro completo em Vendas › Pedidos.' })}>
              <Plus /> Novo registro
            </Button>
          </>
        }
      />
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por código ou parceiro" aria-label="Buscar registros" className="bg-card pl-8" />
      </div>
      <DataTable
        caption={`Registros de ${sub.name}`}
        rows={filtered}
        columns={columns}
        getRowId={(r) => r.id}
        selected={selected}
        onSelectedChange={setSelected}
        empty={<EmptyState filtered onClear={() => setQ('')} />}
        bulkActions={(ids) => (
          <Button size="sm" variant="outline" className="bg-card" onClick={() => { toast.success(`${ids.length} registros exportados`); setSelected(new Set()) }}>
            Exportar seleção
          </Button>
        )}
      />
    </div>
  )
}
