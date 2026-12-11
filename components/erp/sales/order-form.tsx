'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { customers, products, sellers } from '@/lib/erp/mock-data'
import { formatCurrency } from '@/lib/erp/format'
import type { Order } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/erp/page-header'
import { EmptyState } from '@/components/erp/states'

const channels: Order['channel'][] = ['Loja física', 'E-commerce', 'Representante', 'Marketplace']
const payments: Order['payment'][] = ['Boleto', 'Pix', 'Cartão', 'Faturado 30d']
const statesByRegion: Record<Order['region'], string[]> = {
  Sul: ['PR', 'RS', 'SC'],
  Sudeste: ['ES', 'MG', 'RJ', 'SP'],
  'Centro-Oeste': ['DF', 'GO', 'MS', 'MT'],
  Nordeste: ['BA', 'CE', 'PE', 'RN'],
  Norte: ['AM', 'PA', 'TO'],
}

type Line = { key: number; sku: string; qty: string; price: string }
type Errors = Partial<Record<'customer' | 'seller' | 'state' | 'lines', string>>

const selectClass =
  'h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:opacity-50'

function Field({ id, label, error, hint, children, className }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

export function OrderForm({ orderId }: { orderId?: string }) {
  const router = useRouter()
  const { orders, saveOrder } = useErp()
  const existing = orderId ? orders.find((o) => o.id === orderId) : undefined

  const [customer, setCustomer] = useState(existing?.customer ?? '')
  const [seller, setSeller] = useState<string>(existing?.seller ?? '')
  const [channel, setChannel] = useState<Order['channel']>(existing?.channel ?? 'Representante')
  const [payment, setPayment] = useState<Order['payment']>(existing?.payment ?? 'Boleto')
  const [region, setRegion] = useState<Order['region']>(existing?.region ?? 'Sudeste')
  const [state, setState] = useState(existing?.state ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [lines, setLines] = useState<Line[]>(
    existing
      ? [{ key: 1, sku: products[0].sku, qty: String(existing.items), price: (existing.total / Math.max(existing.items, 1)).toFixed(2) }]
      : [{ key: 1, sku: '', qty: '1', price: '' }],
  )
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  if (orderId && !existing) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState title="Pedido não encontrado" description={`O pedido ${orderId} não existe ou foi excluído.`} action={<Button variant="outline" onClick={() => router.push('/vendas/pedidos')}>Voltar aos pedidos</Button>} />
      </div>
    )
  }

  const lineTotal = (l: Line) => (Number(l.qty) || 0) * (Number(l.price) || 0)
  const total = lines.reduce((s, l) => s + lineTotal(l), 0)
  const items = lines.reduce((s, l) => s + (Number(l.qty) || 0), 0)

  function updateLine(key: number, patch: Partial<Line>) {
    setLines((ls) =>
      ls.map((l) => {
        if (l.key !== key) return l
        const next = { ...l, ...patch }
        if (patch.sku) {
          const p = products.find((x) => x.sku === patch.sku)
          if (p) next.price = p.price.toFixed(2)
        }
        return next
      }),
    )
  }

  function validate(): Errors {
    const e: Errors = {}
    if (!customers.includes(customer as (typeof customers)[number])) e.customer = 'Selecione um cliente da lista.'
    if (!seller) e.seller = 'Informe o vendedor responsável.'
    if (!state) e.state = 'Selecione a UF de entrega.'
    if (lines.some((l) => !l.sku || !(Number(l.qty) > 0) || !(Number(l.price) > 0))) e.lines = 'Cada item precisa de produto, quantidade e preço maiores que zero.'
    return e
  }

  function submit(status: Order['status']) {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Revise os campos destacados', { description: `${Object.keys(e).length} ${Object.keys(e).length === 1 ? 'campo precisa' : 'campos precisam'} de atenção.` })
      document.getElementById(Object.keys(e)[0] === 'lines' ? 'line-0-sku' : Object.keys(e)[0])?.focus()
      return
    }
    setSaving(true)
    const id = existing?.id ?? `PV-${10481 + orders.length}`
    setTimeout(() => {
      saveOrder({
        id,
        customer,
        seller,
        channel,
        payment,
        region,
        state,
        notes,
        items,
        total,
        status: existing && status === 'rascunho' ? existing.status : status,
        issuedAt: existing?.issuedAt ?? new Date().toISOString(),
      })
      toast.success(existing ? 'Pedido atualizado' : status === 'rascunho' ? 'Rascunho salvo' : 'Pedido emitido', { description: `${id} · ${formatCurrency(total)}` })
      router.push(`/vendas/pedidos/${id}`)
    }, 450)
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit('aprovado')
      }}
      className="mx-auto flex max-w-5xl flex-col gap-6"
    >
      <PageHeader
        backHref={existing ? `/vendas/pedidos/${existing.id}` : '/vendas/pedidos'}
        eyebrow={existing ? `Pedido ${existing.id}` : 'Vendas'}
        title={existing ? 'Editar pedido' : 'Novo pedido de venda'}
        description="Campos obrigatórios são validados ao salvar. O preço é sugerido pela tabela vigente e pode ser ajustado."
      />

      <section className="grid gap-5 rounded-lg border bg-card p-5 md:grid-cols-2" aria-labelledby="sec-cliente">
        <h2 id="sec-cliente" className="text-sm font-semibold md:col-span-2">Cliente e condições</h2>
        <Field id="customer" label="Cliente" error={errors.customer} className="md:col-span-2">
          <Input id="customer" list="customer-options" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Comece a digitar o nome do cliente" aria-invalid={!!errors.customer} aria-describedby={errors.customer ? 'customer-error' : undefined} className="bg-card" autoComplete="off" />
          <datalist id="customer-options">{customers.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field id="seller" label="Vendedor" error={errors.seller}>
          <select id="seller" value={seller} onChange={(e) => setSeller(e.target.value)} className={selectClass} aria-invalid={!!errors.seller} aria-describedby={errors.seller ? 'seller-error' : undefined}>
            <option value="">Selecione</option>
            {sellers.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field id="channel" label="Canal de venda">
          <select id="channel" value={channel} onChange={(e) => setChannel(e.target.value as Order['channel'])} className={selectClass}>
            {channels.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field id="payment" label="Forma de pagamento">
          <select id="payment" value={payment} onChange={(e) => setPayment(e.target.value as Order['payment'])} className={selectClass}>
            {payments.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="region" label="Região">
            <select id="region" value={region} onChange={(e) => { setRegion(e.target.value as Order['region']); setState('') }} className={selectClass}>
              {Object.keys(statesByRegion).map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field id="state" label="UF" error={errors.state}>
            <select id="state" value={state} onChange={(e) => setState(e.target.value)} className={selectClass} aria-invalid={!!errors.state} aria-describedby={errors.state ? 'state-error' : undefined}>
              <option value="">—</option>
              {statesByRegion[region].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
      </section>

      <section className="flex flex-col rounded-lg border bg-card" aria-labelledby="sec-itens">
        <header className="flex items-center justify-between border-b px-5 py-3">
          <h2 id="sec-itens" className="text-sm font-semibold">Itens</h2>
          <Button type="button" size="sm" variant="outline" onClick={() => setLines((ls) => [...ls, { key: Date.now(), sku: '', qty: '1', price: '' }])}>
            <Plus /> Adicionar item
          </Button>
        </header>
        <ul className="divide-y">
          {lines.map((l, i) => (
            <li key={l.key} className="grid grid-cols-6 items-end gap-3 px-5 py-4 md:grid-cols-12">
              <div className="col-span-6 flex flex-col gap-1.5 md:col-span-6">
                <Label htmlFor={`line-${i}-sku`} className={cn(i > 0 && 'md:sr-only')}>Produto</Label>
                <select id={`line-${i}-sku`} value={l.sku} onChange={(e) => updateLine(l.key, { sku: e.target.value })} className={selectClass} aria-invalid={!!errors.lines && !l.sku}>
                  <option value="">Selecione o produto</option>
                  {products.filter((p) => p.status === 'ativo').slice(0, 40).map((p) => <option key={p.sku} value={p.sku}>{p.sku} · {p.name}</option>)}
                </select>
              </div>
              <div className="col-span-2 flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor={`line-${i}-qty`} className={cn(i > 0 && 'md:sr-only')}>Qtd.</Label>
                <Input id={`line-${i}-qty`} type="number" inputMode="numeric" min={1} value={l.qty} onChange={(e) => updateLine(l.key, { qty: e.target.value })} aria-invalid={!!errors.lines && !(Number(l.qty) > 0)} className="bg-card tabular" />
              </div>
              <div className="col-span-2 flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor={`line-${i}-price`} className={cn(i > 0 && 'md:sr-only')}>Preço un.</Label>
                <Input id={`line-${i}-price`} type="number" inputMode="decimal" min={0} step="0.01" value={l.price} onChange={(e) => updateLine(l.key, { price: e.target.value })} aria-invalid={!!errors.lines && !(Number(l.price) > 0)} className="bg-card tabular" />
              </div>
              <div className="col-span-2 flex items-center justify-end gap-2 md:col-span-2">
                <span className="h-9 py-2 text-sm font-medium tabular">{formatCurrency(lineTotal(l))}</span>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remover item ${i + 1}`} disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {errors.lines && <p role="alert" className="border-t px-5 py-2.5 text-xs font-medium text-destructive">{errors.lines}</p>}
        <footer className="flex items-center justify-between border-t bg-muted/50 px-5 py-3 text-sm">
          <span className="text-muted-foreground tabular">{items} {items === 1 ? 'unidade' : 'unidades'}</span>
          <span>Total <span className="ml-2 text-base font-semibold tabular">{formatCurrency(total)}</span></span>
        </footer>
      </section>

      <section className="rounded-lg border bg-card p-5" aria-labelledby="sec-obs">
        <Field id="notes" label="Observações" hint="Visível na nota fiscal e no romaneio de entrega.">
          <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="bg-card" />
        </Field>
        <h2 id="sec-obs" className="sr-only">Observações</h2>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:flex-row sm:justify-end md:-mx-8 md:px-8">
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={saving}>Cancelar</Button>
        {!existing && <Button type="button" variant="outline" disabled={saving} onClick={() => submit('rascunho')}>Salvar rascunho</Button>}
        <Button type="submit" disabled={saving}>{saving ? 'Salvando…' : existing ? 'Salvar alterações' : 'Emitir pedido'}</Button>
      </div>
    </form>
  )
}
