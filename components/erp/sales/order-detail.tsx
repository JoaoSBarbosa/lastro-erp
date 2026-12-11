'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Pencil, Printer, Trash2, XCircle } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { formatCurrency, formatDate, formatTime } from '@/lib/erp/format'
import type { OrderStatus } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/erp/page-header'
import { EmptyState } from '@/components/erp/states'
import { Status, orderStatusMeta } from '@/components/erp/status'
import { ConfirmDialog } from '@/components/erp/confirm-dialog'

const flow: OrderStatus[] = ['rascunho', 'aprovado', 'faturado', 'enviado', 'entregue']
const nextAction: Partial<Record<OrderStatus, string>> = {
  rascunho: 'Aprovar pedido',
  aprovado: 'Faturar',
  faturado: 'Registrar envio',
  enviado: 'Confirmar entrega',
}

export function OrderDetail({ id }: { id: string }) {
  const router = useRouter()
  const { orders, saveOrder, deleteOrders } = useErp()
  const order = orders.find((o) => o.id === id)
  const [confirm, setConfirm] = useState<'cancel' | 'delete' | null>(null)

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState title="Pedido não encontrado" description={`O pedido ${id} não existe ou foi excluído.`} action={<Button variant="outline" render={<Link href="/vendas/pedidos" />}>Voltar aos pedidos</Button>} />
      </div>
    )
  }

  const step = flow.indexOf(order.status)
  const canceled = order.status === 'cancelado'
  const advance = () => {
    const next = flow[step + 1]
    saveOrder({ ...order, status: next })
    toast.success(`Pedido ${orderStatusMeta[next].label.toLowerCase()}`, { description: order.id })
  }

  const details: [string, React.ReactNode][] = [
    ['Cliente', order.customer],
    ['Vendedor', order.seller],
    ['Canal', order.channel],
    ['Pagamento', order.payment],
    ['Entrega', `${order.state} · ${order.region}`],
    ['Emissão', `${formatDate(order.issuedAt)} às ${formatTime(order.issuedAt)}`],
  ]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        backHref="/vendas/pedidos"
        eyebrow="Pedidos de venda"
        title={<span className="flex flex-wrap items-center gap-3"><span className="font-mono">{order.id}</span><Status tone={orderStatusMeta[order.status].tone}>{orderStatusMeta[order.status].label}</Status></span>}
        description={order.customer}
        actions={
          <>
            <Button variant="outline" onClick={() => window.print()}><Printer /> Imprimir</Button>
            {!canceled && order.status !== 'entregue' && (
              <Button variant="outline" render={<Link href={`/vendas/pedidos/${order.id}/editar`} />}><Pencil /> Editar</Button>
            )}
            {nextAction[order.status] && <Button onClick={advance}><Check /> {nextAction[order.status]}</Button>}
          </>
        }
      />

      <section aria-label="Andamento" className="rounded-lg border bg-card p-5">
        <ol className="grid grid-cols-5 gap-2">
          {flow.map((s, i) => {
            const done = !canceled && i <= step
            return (
              <li key={s} className="flex flex-col gap-2">
                <span className={cn('h-1.5 rounded-full', done ? 'bg-primary' : 'bg-muted')} />
                <span className={cn('text-xs', done ? 'font-medium text-foreground' : 'text-muted-foreground', i === step && !canceled && 'text-primary')} aria-current={i === step ? 'step' : undefined}>
                  {orderStatusMeta[s].label}
                </span>
              </li>
            )
          })}
        </ol>
        {canceled && <p className="mt-3 text-xs font-medium text-destructive">Pedido cancelado — o fluxo foi interrompido.</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="dados" className="rounded-lg border bg-card lg:col-span-2">
          <h2 id="dados" className="border-b px-5 py-3 text-sm font-semibold">Dados do pedido</h2>
          <dl className="grid sm:grid-cols-2">
            {details.map(([k, v], i) => (
              <div key={k} className={cn('flex flex-col gap-0.5 px-5 py-3', i >= 2 && 'border-t', i % 2 === 1 && 'sm:border-l', i === 1 && 'border-t sm:border-t-0')}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="text-sm">{v}</dd>
              </div>
            ))}
          </dl>
          {order.notes && (
            <div className="border-t px-5 py-3">
              <p className="text-xs text-muted-foreground">Observações</p>
              <p className="text-sm leading-relaxed">{order.notes}</p>
            </div>
          )}
        </section>
        <aside aria-labelledby="totais" className="flex flex-col rounded-lg border bg-card">
          <h2 id="totais" className="border-b px-5 py-3 text-sm font-semibold">Totais</h2>
          <dl className="flex flex-1 flex-col gap-2 px-5 py-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Itens</dt><dd className="tabular">{order.items}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular">{formatCurrency(order.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Frete</dt><dd className="tabular">{formatCurrency(0)}</dd></div>
            <div className="mt-2 flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd className={cn('tabular', canceled && 'line-through text-muted-foreground')}>{formatCurrency(order.total)}</dd></div>
          </dl>
          <div className="flex flex-col gap-2 border-t p-4">
            {!canceled && order.status !== 'entregue' && (
              <Button variant="outline" onClick={() => setConfirm('cancel')}><XCircle /> Cancelar pedido</Button>
            )}
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirm('delete')}><Trash2 /> Excluir</Button>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === 'cancel' ? `Cancelar o pedido ${order.id}?` : `Excluir o pedido ${order.id}?`}
        description={confirm === 'cancel' ? 'O pedido permanece no histórico com status Cancelado e não poderá ser faturado.' : 'O registro será removido permanentemente.'}
        confirmLabel={confirm === 'cancel' ? 'Cancelar pedido' : 'Excluir'}
        destructive
        onConfirm={() => {
          if (confirm === 'cancel') {
            saveOrder({ ...order, status: 'cancelado' })
            toast.success('Pedido cancelado')
          } else {
            deleteOrders([order.id])
            toast.success('Pedido excluído')
            router.push('/vendas/pedidos')
          }
          setConfirm(null)
        }}
      />
    </div>
  )
}
