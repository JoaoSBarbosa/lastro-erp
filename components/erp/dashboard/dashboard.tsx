'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, FilePlus2, Receipt, RotateCw, UserPlus } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, ReferenceLine, XAxis, YAxis } from 'recharts'
import { useErp } from '@/lib/erp/store'
import { cashflowSeries, recentActivity, receivables, revenueSeries } from '@/lib/erp/mock-data'
import { formatCompact, formatCurrency, formatRelative, formatShortDate } from '@/lib/erp/format'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Status, orderStatusMeta } from '@/components/erp/status'
import { cn } from '@/lib/utils'

const revenueConfig = {
  faturado: { label: 'Faturado (R$ mil)', color: 'var(--chart-1)' },
  meta: { label: 'Meta (R$ mil)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const cashConfig = {
  entradas: { label: 'Entradas (R$ mil)', color: 'var(--chart-1)' },
  saidas: { label: 'Saídas (R$ mil)', color: 'var(--chart-4)' },
} satisfies ChartConfig

function Panel({ title, description, action, children, className }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col rounded-lg border bg-card', className)} aria-label={title}>
      <header className="flex items-start justify-between gap-4 px-4 pt-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="flex-1 p-4">{children}</div>
    </section>
  )
}

function Delta({ value, inverse }: { value: number; inverse?: boolean }) {
  const up = value >= 0
  const good = inverse ? !up : up
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium tabular', good ? 'text-success' : 'text-destructive')}>
      <Icon className="size-3.5" aria-hidden="true" />
      {up ? '+' : ''}
      {value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
      <span className="sr-only">{good ? '(positivo)' : '(negativo)'}</span>
    </span>
  )
}

export function Dashboard() {
  const { orders } = useErp()
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700)
    return () => clearTimeout(t)
  }, [])
  const refresh = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 900)
  }

  const valid = orders.filter((o) => o.status !== 'cancelado')
  const total = valid.reduce((s, o) => s + o.total, 0)
  const ticket = total / Math.max(1, valid.length)
  const overdue = receivables.filter((r) => r.status === 'vencido')
  const overdueAmount = overdue.reduce((s, r) => s + r.amount, 0)
  const receivableAmount = receivables.filter((r) => r.status !== 'pago').reduce((s, r) => s + r.amount, 0)

  const channels = (['E-commerce', 'Representante', 'Loja física', 'Marketplace'] as const).map((c) => ({
    name: c,
    value: valid.filter((o) => o.channel === c).reduce((s, o) => s + o.total, 0),
  }))
  const channelMax = Math.max(...channels.map((c) => c.value))

  const kpis = [
    { label: 'Faturamento em outubro', value: formatCurrency(1064000), delta: 7.8, hint: 'vs. setembro' },
    { label: 'Pedidos no período', value: valid.length.toString(), delta: 4.2, hint: `${orders.length - valid.length} cancelados` },
    { label: 'Ticket médio', value: formatCurrency(ticket), delta: -1.6, hint: 'vs. média 90 dias' },
    { label: 'Títulos vencidos', value: formatCurrency(overdueAmount), delta: -12.4, hint: `${overdue.length} títulos`, inverse: true },
  ]

  const goal = 1064 / 940

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-muted-foreground">Segunda-feira, 12 de outubro · Lastro Distribuição Ltda.</p>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Bom dia, Mariana</h1>
          <p className="text-sm text-muted-foreground">
            {overdue.length} títulos vencidos e {orders.filter((o) => o.status === 'aprovado').length} pedidos aguardando faturamento.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={refresh} disabled={loading} aria-label="Atualizar indicadores">
            <RotateCw className={cn(loading && 'animate-spin')} /> Atualizar
          </Button>
          <Button variant="outline" render={<Link href="/admin/pessoas/nova" />}>
            <UserPlus /> Nova pessoa
          </Button>
          <Button render={<Link href="/vendas/pedidos/novo" />}>
            <FilePlus2 /> Novo pedido
          </Button>
        </div>
      </div>

      <section aria-label="Indicadores gerais" className="grid grid-cols-2 overflow-hidden rounded-lg border bg-card lg:grid-cols-4">
        {kpis.map((k, i) => (
          <div key={k.label} className={cn('flex flex-col gap-2 p-4', i % 2 === 1 && 'border-l', i >= 2 && 'border-t lg:border-t-0', i === 2 && 'lg:border-l')}>
            <p className="text-xs text-muted-foreground">{k.label}</p>
            {loading ? (
              <Skeleton className="h-7 w-3/4" />
            ) : (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xl font-semibold tracking-tight tabular md:text-2xl">
                {k.value}
              </motion.p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {loading ? <Skeleton className="h-3.5 w-24" /> : <><Delta value={k.delta} inverse={k.inverse} /><span className="text-xs text-muted-foreground">{k.hint}</span></>}
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel
          title="Evolução do faturamento"
          description="Últimos 12 meses, em R$ mil"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded bg-chart-1" aria-hidden="true" />Faturado</span>
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 border-t border-dashed border-chart-2" aria-hidden="true" />Meta</span>
            </div>
          }
        >
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ChartContainer config={revenueConfig} className="h-64 w-full">
              <AreaChart data={revenueSeries} margin={{ left: -16, right: 4, top: 8 }}>
                <defs>
                  <linearGradient id="fillFat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-faturado)" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="var(--color-faturado)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={48} domain={[600, 'auto']} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area dataKey="faturado" type="monotone" stroke="var(--color-faturado)" strokeWidth={2} fill="url(#fillFat)" animationDuration={700} />
                <Line dataKey="meta" type="monotone" stroke="var(--color-meta)" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ChartContainer>
          )}
        </Panel>

        <Panel title="Receita por canal" description="Pedidos válidos do período">
          <ul className="flex flex-col gap-4">
            {channels.map((c, i) => (
              <li key={c.name} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span>{c.name}</span>
                  {loading ? <Skeleton className="h-3.5 w-16" /> : <span className="font-medium tabular">{formatCompact(c.value)}</span>}
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted" role="meter" aria-valuenow={Math.round((c.value / total) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.name}: participação`}>
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    style={{ opacity: 1 - i * 0.18 }}
                    initial={{ width: 0 }}
                    animate={{ width: loading ? 0 : `${(c.value / channelMax) * 100}%` }}
                    transition={{ duration: 0.6, delay: i * 0.06, ease: [0.2, 0, 0, 1] }}
                  />
                </div>
                <span className="text-xs text-muted-foreground tabular">{((c.value / total) * 100).toFixed(1).replace('.', ',')}% da receita</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel title="Fluxo de caixa diário" description={`A receber em aberto: ${formatCurrency(receivableAmount)}`} className="lg:col-span-2">
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <ChartContainer config={cashConfig} className="h-52 w-full">
              <BarChart data={cashflowSeries} stackOffset="sign" margin={{ left: -16, right: 4 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} interval={1} />
                <YAxis tickLine={false} axisLine={false} width={48} />
                <ReferenceLine y={0} stroke="var(--border)" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="entradas" stackId="a" fill="var(--color-entradas)" radius={[3, 3, 0, 0]} animationDuration={600} />
                <Bar dataKey="saidas" stackId="a" fill="var(--color-saidas)" radius={[3, 3, 0, 0]} animationDuration={600} />
              </BarChart>
            </ChartContainer>
          )}
        </Panel>

        <Panel title="Desempenho operacional" description="Metas do mês corrente">
          <dl className="flex flex-col divide-y">
            {[
              { label: 'Meta de faturamento', value: `${Math.round(goal * 100)}%`, pct: Math.min(goal, 1), note: 'Meta superada em R$ 124 mil' },
              { label: 'Entregas no prazo (OTIF)', value: '93,4%', pct: 0.934, note: 'Objetivo: 95%' },
              { label: 'Giro de estoque', value: '4,1×', pct: 0.68, note: 'Objetivo: 6× ao ano' },
              { label: 'Prazo médio de recebimento', value: '38 dias', pct: 0.55, note: 'Objetivo: 30 dias' },
            ].map((m) => (
              <div key={m.label} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between">
                  <dt className="text-sm">{m.label}</dt>
                  <dd className="text-sm font-semibold tabular">{m.value}</dd>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <motion.div className="h-full rounded-full bg-highlight" initial={{ width: 0 }} animate={{ width: `${m.pct * 100}%` }} transition={{ duration: 0.6 }} />
                </div>
                <p className="text-xs text-muted-foreground">{m.note}</p>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel
          title="Últimos pedidos"
          className="lg:col-span-2"
          action={
            <Button variant="ghost" size="sm" render={<Link href="/vendas/pedidos" />}>
              Ver todos <ArrowRight />
            </Button>
          }
        >
          <div className="-mx-4 -mb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Últimos pedidos emitidos</caption>
              <thead>
                <tr className="h-9 border-y bg-muted/50 text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-4 font-medium">Pedido</th>
                  <th scope="col" className="px-4 font-medium">Cliente</th>
                  <th scope="col" className="hidden px-4 font-medium sm:table-cell">Emissão</th>
                  <th scope="col" className="px-4 font-medium">Status</th>
                  <th scope="col" className="px-4 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="h-10 border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 font-mono text-xs">
                      <Link href={`/vendas/pedidos/${o.id}`} className="rounded outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">{o.id}</Link>
                    </td>
                    <td className="max-w-48 truncate px-4">{o.customer}</td>
                    <td className="hidden px-4 text-muted-foreground tabular sm:table-cell">{formatShortDate(o.issuedAt)}</td>
                    <td className="px-4"><Status tone={orderStatusMeta[o.status].tone}>{orderStatusMeta[o.status].label}</Status></td>
                    <td className="px-4 text-right font-medium tabular">{formatCurrency(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Atividades recentes">
          <ol className="relative flex flex-col gap-4 before:absolute before:top-1 before:bottom-1 before:left-[5px] before:w-px before:bg-border">
            {recentActivity.slice(0, 6).map((a) => (
              <li key={a.id} className="relative flex gap-3 pl-5 text-sm">
                <span className={cn('absolute top-1.5 left-0 size-[11px] rounded-full border-2 border-card', a.kind === 'delete' ? 'bg-destructive' : a.kind === 'access' ? 'bg-highlight' : 'bg-primary')} aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <p className="leading-snug text-pretty">
                    <span className="font-medium">{a.who}</span> {a.action} <span className="font-mono text-xs">{a.target}</span>
                  </p>
                  <time dateTime={a.at} className="text-xs text-muted-foreground">{formatRelative(a.at)}</time>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <section aria-label="Atalhos" className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: '/vendas/pedidos/novo', label: 'Emitir pedido de venda', hint: 'Vendas', icon: FilePlus2 },
          { href: '/financeiro/contas-a-receber', label: 'Baixar títulos a receber', hint: 'Financeiro', icon: Receipt },
          { href: '/estoque/produtos', label: 'Consultar posição de estoque', hint: 'Estoque', icon: ArrowRight },
          { href: '/admin/acessos', label: 'Revisar acessos de pessoas', hint: 'Administração', icon: UserPlus },
        ].map((s) => (
          <Link key={s.href} href={s.href} className="group flex items-center justify-between gap-3 bg-card px-4 py-3.5 outline-none transition-colors hover:bg-accent focus-visible:bg-accent">
            <span className="flex flex-col">
              <span className="text-xs text-muted-foreground">{s.hint}</span>
              <span className="text-sm font-medium">{s.label}</span>
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden="true" />
          </Link>
        ))}
      </section>
    </div>
  )
}
