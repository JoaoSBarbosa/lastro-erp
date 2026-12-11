'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Search } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { initials } from '@/lib/erp/format'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/erp/page-header'
import { ModuleIcon } from '@/components/erp/module-icon'
import { Status, personStatusMeta } from '@/components/erp/status'
import { EmptyState } from '@/components/erp/states'

export function AccessManager({ initialPersonId }: { initialPersonId?: string }) {
  const { people, modules, setAccess } = useErp()
  const [personId, setPersonId] = useState(initialPersonId && people.some((p) => p.id === initialPersonId) ? initialPersonId : people[0]?.id)
  const [q, setQ] = useState('')
  const person = people.find((p) => p.id === personId)
  const [draft, setDraft] = useState<Set<string>>(new Set(person?.access ?? []))
  const dirty = !!person && (draft.size !== person.access.length || person.access.some((a) => !draft.has(a)))

  function choose(id: string) {
    if (dirty && !window.confirm('Há alterações não salvas. Descartar e trocar de pessoa?')) return
    setPersonId(id)
    setDraft(new Set(people.find((p) => p.id === id)?.access ?? []))
  }
  function toggle(keys: string[], on: boolean) {
    setDraft((d) => {
      const n = new Set(d)
      keys.forEach((k) => (on ? n.add(k) : n.delete(k)))
      return n
    })
  }

  const list = people.filter((p) => !q || `${p.name} ${p.department}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader eyebrow="Administração" title="Gestão de acessos" description="Defina, por pessoa, quais submódulos ela pode usar. Módulos desativados não aparecem para ninguém." />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <aside aria-label="Pessoas" className="flex flex-col overflow-hidden rounded-lg border bg-card lg:max-h-[calc(100svh-14rem)]">
          <div className="relative border-b p-2">
            <Search className="pointer-events-none absolute top-1/2 left-4.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar pessoas" aria-label="Filtrar pessoas" className="border-0 bg-transparent pl-8 shadow-none" />
          </div>
          <ul className="flex gap-1 overflow-x-auto p-1.5 lg:flex-col lg:overflow-y-auto">
            {list.map((p) => (
              <li key={p.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => choose(p.id)}
                  aria-current={p.id === personId}
                  className={cn('flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring', p.id === personId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
                >
                  <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold', p.id === personId ? 'bg-primary-foreground/15' : 'bg-secondary text-secondary-foreground')} aria-hidden="true">{initials(p.name)}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{p.name}</span>
                    <span className={cn('truncate text-xs', p.id === personId ? 'text-primary-foreground/75' : 'text-muted-foreground')}>{p.role} · {p.access.length} acessos</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {!person ? (
          <div className="rounded-lg border bg-card"><EmptyState title="Selecione uma pessoa" description="Escolha alguém à esquerda para editar os acessos." /></div>
        ) : (
          <section aria-labelledby="perm-title" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 id="perm-title" className="text-base font-semibold">{person.name}</h2>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">{person.role} · {person.department} <Status tone={personStatusMeta[person.status].tone}>{personStatusMeta[person.status].label}</Status></p>
              </div>
              <p className="text-sm text-muted-foreground tabular" aria-live="polite">{draft.size} submódulos selecionados</p>
            </div>
            <ul className="grid gap-3 xl:grid-cols-2">
              {modules.map((m) => {
                const keys = m.submodules.map((s) => `${m.slug}.${s.slug}`)
                const count = keys.filter((k) => draft.has(k)).length
                const all = count === keys.length && keys.length > 0
                return (
                  <li key={m.id} className={cn('overflow-hidden rounded-lg border bg-card', !m.active && 'opacity-60')}>
                    <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-2.5">
                      <Checkbox
                        id={`mod-${m.id}`}
                        checked={all}
                        indeterminate={count > 0 && !all}
                        onCheckedChange={(c) => toggle(keys, !!c)}
                        aria-label={`Todos os submódulos de ${m.name}`}
                      />
                      <ModuleIcon icon={m.icon} className="size-4 text-muted-foreground" />
                      <label htmlFor={`mod-${m.id}`} className="flex-1 text-sm font-semibold">{m.name}</label>
                      <span className="text-xs text-muted-foreground tabular">{count}/{keys.length}</span>
                      {!m.active && <Status tone="neutral">Desativado</Status>}
                    </div>
                    <ul className="grid gap-px sm:grid-cols-2">
                      {m.submodules.map((s) => {
                        const k = `${m.slug}.${s.slug}`
                        return (
                          <li key={s.id}>
                            <label className="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm hover:bg-muted/50">
                              <Checkbox checked={draft.has(k)} onCheckedChange={(c) => toggle([k], !!c)} />
                              {s.name}
                            </label>
                          </li>
                        )
                      })}
                    </ul>
                  </li>
                )
              })}
            </ul>
            <div className={cn('sticky bottom-0 -mx-4 flex items-center justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur transition-opacity md:-mx-8 md:px-8', !dirty && 'opacity-70')}>
              {dirty && <span className="mr-auto text-xs font-medium text-muted-foreground">Alterações não salvas</span>}
              <Button variant="ghost" disabled={!dirty} onClick={() => setDraft(new Set(person.access))}>Descartar</Button>
              <Button
                disabled={!dirty}
                onClick={() => {
                  setAccess(person.id, [...draft])
                  toast.success('Acessos atualizados', { description: `${person.name} · ${draft.size} submódulos` })
                }}
              >
                Salvar acessos
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
