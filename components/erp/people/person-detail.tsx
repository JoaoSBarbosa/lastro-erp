'use client'

import Link from 'next/link'
import { toast } from 'sonner'
import { KeyRound, Pencil } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { formatDate, formatRelative, initials } from '@/lib/erp/format'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { PageHeader } from '@/components/erp/page-header'
import { EmptyState } from '@/components/erp/states'
import { Status, personStatusMeta } from '@/components/erp/status'
import { ModuleIcon } from '@/components/erp/module-icon'

export function PersonDetail({ id }: { id: string }) {
  const { people, modules, setPeopleStatus } = useErp()
  const p = people.find((x) => x.id === id)
  if (!p) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState title="Pessoa não encontrada" description="O cadastro não existe ou foi excluído." action={<Button variant="outline" render={<Link href="/admin/pessoas" />}>Voltar</Button>} />
      </div>
    )
  }
  const grants = modules
    .map((m) => ({ m, subs: m.submodules.filter((s) => p.access.includes(`${m.slug}.${s.slug}`)) }))
    .filter((g) => g.subs.length > 0)
  const info: [string, string][] = [
    ['E-mail', p.email],
    ['CPF', p.document],
    ['Telefone', p.phone || '—'],
    ['Departamento', p.department],
    ['Cadastro', formatDate(p.createdAt)],
    ['Último acesso', formatRelative(p.lastAccess)],
  ]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        backHref="/admin/pessoas"
        eyebrow="Pessoas"
        title={
          <span className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground" aria-hidden="true">{initials(p.name)}</span>
            {p.name}
          </span>
        }
        description={<span className="flex items-center gap-2">{p.role} · <Status tone={personStatusMeta[p.status].tone}>{personStatusMeta[p.status].label}</Status></span>}
        actions={
          <>
            <Button variant="outline" render={<Link href={`/admin/acessos?pessoa=${p.id}`} />}><KeyRound /> Acessos</Button>
            <Button render={<Link href={`/admin/pessoas/${p.id}/editar`} />}><Pencil /> Editar</Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="info" className="rounded-lg border bg-card">
          <h2 id="info" className="border-b px-5 py-3 text-sm font-semibold">Cadastro</h2>
          <dl className="divide-y">
            {info.map(([k, val]) => (
              <div key={k} className="flex flex-col gap-0.5 px-5 py-2.5">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="truncate text-sm">{val}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center justify-between gap-4 border-t px-5 py-3">
            <label htmlFor="active" className="flex flex-col">
              <span className="text-sm font-medium">Acesso liberado</span>
              <span className="text-xs text-muted-foreground">Desative para bloquear o login</span>
            </label>
            <Switch
              id="active"
              checked={p.status === 'ativo'}
              onCheckedChange={(c) => {
                setPeopleStatus([p.id], c ? 'ativo' : 'bloqueado')
                toast.success(c ? 'Acesso liberado' : 'Acesso bloqueado')
              }}
            />
          </div>
        </section>
        <section aria-labelledby="perms" className="rounded-lg border bg-card lg:col-span-2">
          <header className="flex items-center justify-between border-b px-5 py-3">
            <h2 id="perms" className="text-sm font-semibold">Acessos concedidos</h2>
            <span className="text-xs text-muted-foreground tabular">{p.access.length} submódulos</span>
          </header>
          {grants.length === 0 ? (
            <EmptyState title="Sem acessos" description="Esta pessoa ainda não tem permissão em nenhum submódulo." action={<Button size="sm" variant="outline" render={<Link href={`/admin/acessos?pessoa=${p.id}`} />}>Conceder acessos</Button>} />
          ) : (
            <ul className="divide-y">
              {grants.map(({ m, subs }) => (
                <li key={m.id} className="flex gap-3 px-5 py-3">
                  <ModuleIcon icon={m.icon} className="mt-0.5 size-4 text-muted-foreground" />
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium">{m.name}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {subs.map((s) => <span key={s.id} className="rounded border bg-muted/50 px-1.5 py-0.5 text-xs">{s.name}</span>)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
