'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { implementedListings } from '@/lib/erp/catalog'
import { Button } from '@/components/ui/button'
import { ModuleIcon } from '@/components/erp/module-icon'
import { PageHeader } from '@/components/erp/page-header'
import { EmptyState } from '@/components/erp/states'

export function ModuleOverview({ slug }: { slug: string }) {
  const { modules } = useErp()
  const mod = modules.find((m) => m.slug === slug)
  if (!mod || !mod.active) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState />
        <p className="pb-8 text-center text-sm text-muted-foreground">
          Este módulo não existe ou está desativado.{' '}
          <Link href="/modulos" className="font-medium text-primary underline-offset-2 hover:underline">
            Ver módulos disponíveis
          </Link>
        </p>
      </div>
    )
  }
  const subs = mod.submodules.filter((s) => s.active)

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        backHref="/modulos"
        eyebrow="Módulo"
        title={
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ModuleIcon icon={mod.icon} className="size-5" />
            </span>
            {mod.name}
          </span>
        }
        description={mod.description}
        actions={
          slug === 'vendas' && (
            <Button render={<Link href="/vendas/pedidos/novo" />}>Novo pedido</Button>
          )
        }
      />

      <section aria-label="Submódulos" className="overflow-hidden rounded-lg border bg-card">
        <header className="flex items-center justify-between border-b bg-muted/50 px-4 py-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Submódulos</h2>
          <span className="text-xs text-muted-foreground tabular">{subs.length} disponíveis</span>
        </header>
        <ul className="divide-y">
          {subs.map((s, i) => {
            const live = implementedListings.includes(`${mod.slug}.${s.slug}`)
            return (
              <motion.li key={s.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.035, duration: 0.18 }}>
                <Link
                  href={`/${mod.slug}/${s.slug}`}
                  className="group flex items-center gap-4 px-4 py-3.5 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-medium">{s.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{s.description}</span>
                  </div>
                  {live && <span className="hidden text-xs text-muted-foreground sm:inline">Listagem completa</span>}
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </motion.li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
