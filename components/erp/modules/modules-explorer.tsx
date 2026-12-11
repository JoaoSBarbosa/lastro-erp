'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { groupLabels } from '@/lib/erp/catalog'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ModuleIcon } from '@/components/erp/module-icon'
import { PageHeader } from '@/components/erp/page-header'

export function ModulesExplorer() {
  const { modules } = useErp()
  const visible = modules.filter((m) => m.active)
  const [selectedId, setSelectedId] = useState(visible[0]?.id)
  const selected = visible.find((m) => m.id === selectedId) ?? visible[0]
  const groups = (['operacao', 'gestao'] as const).map((g) => ({ g, list: visible.filter((m) => m.group === g) }))

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Módulos"
        description="Áreas funcionais disponíveis para a sua empresa. Selecione um módulo para ver seus submódulos e acessar as telas."
        actions={
          <Button variant="outline" render={<Link href="/admin/modulos" />}>
            Gerenciar estrutura
          </Button>
        }
      />

      <div className="grid grid-cols-1 overflow-hidden rounded-lg border bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <nav aria-label="Lista de módulos" className="flex flex-col border-b lg:border-r lg:border-b-0">
          {groups.map(({ g, list }) => (
            <div key={g} className="flex flex-col">
              <p className="border-b bg-muted/50 px-4 py-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{groupLabels[g]}</p>
              <ul className="flex flex-col">
                {list.map((m) => {
                  const isSel = m.id === selected?.id
                  return (
                    <li key={m.id} className="border-b last:border-b-0">
                      <button
                        type="button"
                        onClick={() => setSelectedId(m.id)}
                        aria-pressed={isSel}
                        className="relative flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
                      >
                        {isSel && (
                          <motion.span
                            layoutId="module-selected"
                            className="absolute inset-0 bg-accent"
                            transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={cn(
                            'relative flex size-9 shrink-0 items-center justify-center rounded-md border bg-card text-muted-foreground transition-colors',
                            isSel && 'border-primary/30 text-primary',
                          )}
                        >
                          <ModuleIcon icon={m.icon} className="size-4.5" />
                        </span>
                        <span className="relative flex min-w-0 flex-1 flex-col">
                          <span className={cn('text-sm font-medium', isSel && 'text-accent-foreground')}>{m.name}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {m.submodules.filter((s) => s.active).length} submódulos
                            {m.availability === 'implantacao' && ' · em implantação'}
                          </span>
                        </span>
                        <ArrowRight className={cn('relative size-4 text-muted-foreground transition-all', isSel ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0')} aria-hidden="true" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="min-h-96 p-5 lg:p-6" aria-live="polite">
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="flex flex-col gap-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <ModuleIcon icon={selected.icon} className="size-6" />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-lg font-semibold">{selected.name}</h2>
                      <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">{selected.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {selected.availability === 'disponivel' ? (
                          <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-success" aria-hidden="true" />Disponível para uso</span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />Em implantação — acesso parcial</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <Button render={<Link href={`/${selected.slug}`} />} className="shrink-0">
                    Acessar módulo <ArrowRight />
                  </Button>
                </div>

                <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">
                  {selected.submodules
                    .filter((s) => s.active)
                    .map((s, i) => (
                      <motion.li key={s.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.18 }}>
                        <Link
                          href={`/${selected.slug}/${s.slug}`}
                          className="group flex h-full flex-col gap-1 bg-card p-4 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
                        >
                          <span className="flex items-center justify-between text-sm font-medium">
                            {s.name}
                            <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
                          </span>
                          <span className="text-xs leading-relaxed text-pretty text-muted-foreground">{s.description}</span>
                        </Link>
                      </motion.li>
                    ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
