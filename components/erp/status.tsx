import { cn } from '@/lib/utils'

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const toneStyles: Record<Tone, { dot: string; text: string }> = {
  success: { dot: 'bg-success', text: 'text-foreground' },
  warning: { dot: 'bg-warning', text: 'text-foreground' },
  danger: { dot: 'bg-destructive', text: 'text-destructive' },
  info: { dot: 'bg-primary', text: 'text-foreground' },
  neutral: { dot: 'bg-muted-foreground/50', text: 'text-muted-foreground' },
}

/** Indicador de status: ponto + texto, nunca apenas cor. */
export function Status({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  const t = toneStyles[tone]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap', t.text, className)}>
      <span className={cn('size-1.5 shrink-0 rounded-full', t.dot)} aria-hidden="true" />
      {children}
    </span>
  )
}

export const orderStatusMeta = {
  rascunho: { label: 'Rascunho', tone: 'neutral' },
  aprovado: { label: 'Aprovado', tone: 'info' },
  faturado: { label: 'Faturado', tone: 'info' },
  enviado: { label: 'Enviado', tone: 'warning' },
  entregue: { label: 'Entregue', tone: 'success' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
} as const satisfies Record<string, { label: string; tone: Tone }>

export const personStatusMeta = {
  ativo: { label: 'Ativo', tone: 'success' },
  inativo: { label: 'Inativo', tone: 'neutral' },
  pendente: { label: 'Convite pendente', tone: 'warning' },
  bloqueado: { label: 'Bloqueado', tone: 'danger' },
} as const satisfies Record<string, { label: string; tone: Tone }>

export const receivableStatusMeta = {
  aberto: { label: 'Em aberto', tone: 'info' },
  pago: { label: 'Pago', tone: 'success' },
  vencido: { label: 'Vencido', tone: 'danger' },
  renegociado: { label: 'Renegociado', tone: 'warning' },
} as const satisfies Record<string, { label: string; tone: Tone }>
