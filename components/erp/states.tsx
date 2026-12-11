'use client'

import { motion } from 'motion/react'
import { AlertTriangle, Inbox, RotateCw, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function StateFrame({
  icon,
  title,
  description,
  action,
  tone = 'neutral',
  className,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
  tone?: 'neutral' | 'danger'
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex flex-col items-center justify-center gap-3 px-6 py-14 text-center', className)}
    >
      <span
        className={cn(
          'flex size-10 items-center justify-center rounded-full',
          tone === 'danger' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground',
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>
      </div>
      {action}
    </motion.div>
  )
}

export function EmptyState({
  filtered,
  onClear,
  onCreate,
  createLabel = 'Novo registro',
  className,
}: {
  filtered?: boolean
  onClear?: () => void
  onCreate?: () => void
  createLabel?: string
  className?: string
}) {
  if (filtered) {
    return (
      <StateFrame
        className={className}
        icon={<SearchX className="size-5" />}
        title="Nenhum registro corresponde aos filtros"
        description="Revise os critérios aplicados ou limpe os filtros para ver todos os registros."
        action={
          onClear && (
            <Button variant="outline" size="sm" onClick={onClear}>
              Limpar filtros
            </Button>
          )
        }
      />
    )
  }
  return (
    <StateFrame
      className={className}
      icon={<Inbox className="size-5" />}
      title="Ainda não há registros"
      description="Quando os primeiros registros forem criados, eles aparecerão aqui."
      action={
        onCreate && (
          <Button size="sm" onClick={onCreate}>
            {createLabel}
          </Button>
        )
      }
    />
  )
}

export function ErrorState({ onRetry, className }: { onRetry?: () => void; className?: string }) {
  return (
    <StateFrame
      className={className}
      tone="danger"
      icon={<AlertTriangle className="size-5" />}
      title="Não foi possível carregar os dados"
      description="O servidor não respondeu a tempo (código 504). Seus filtros foram mantidos."
      action={
        onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw /> Tentar novamente
          </Button>
        )
      }
    />
  )
}
