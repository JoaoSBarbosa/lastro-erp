'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Ban, CheckCircle2, KeyRound, MoreHorizontal, Pencil, Trash2, UserPlus } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { formatRelative, initials } from '@/lib/erp/format'
import { match, type FilterField, type FilterValues } from '@/lib/erp/filters'
import type { Person } from '@/lib/erp/types'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PageHeader } from '@/components/erp/page-header'
import { DataTable, type Column } from '@/components/erp/data-table'
import { EmptyState } from '@/components/erp/states'
import { Status, personStatusMeta } from '@/components/erp/status'
import { FilterBar } from '@/components/erp/filters/filter-bar'
import { ConfirmDialog } from '@/components/erp/confirm-dialog'

export function PeopleList() {
  const router = useRouter()
  const { people, deletePeople, setPeopleStatus } = useErp()
  const [values, setValues] = useState<FilterValues>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [toDelete, setToDelete] = useState<string[] | null>(null)

  const departments = [...new Set(people.map((p) => p.department))].sort()
  const fields: FilterField[] = [
    { id: 'q', type: 'text', label: 'Buscar', placeholder: 'Nome, e-mail ou CPF', primary: true },
    { id: 'status', type: 'multi', label: 'Situação', options: Object.values(personStatusMeta).map((s) => s.label), primary: true },
    { id: 'role', type: 'select', label: 'Perfil', options: ['Administrador', 'Gestor', 'Operador', 'Consulta'], primary: true },
    { id: 'department', type: 'select', label: 'Departamento', options: departments, primary: true },
    { id: 'created', type: 'daterange', label: 'Cadastro', group: 'Datas' },
  ]

  const rows = useMemo(
    () =>
      people.filter(
        (p) =>
          match.text([p.name, p.email, p.document], values.q) &&
          match.oneOf(personStatusMeta[p.status].label, values.status) &&
          match.eq(p.role, values.role) &&
          match.eq(p.department, values.department) &&
          match.date(p.createdAt, values.created),
      ),
    [people, values],
  )

  const columns: Column<Person>[] = [
    {
      id: 'name',
      header: 'Pessoa',
      sortValue: (p) => p.name,
      cell: (p) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground" aria-hidden="true">{initials(p.name)}</span>
          <div className="flex min-w-0 flex-col">
            <Link href={`/admin/pessoas/${p.id}`} onClick={(e) => e.stopPropagation()} className="truncate font-medium hover:underline">{p.name}</Link>
            <span className="truncate text-xs text-muted-foreground">{p.email}</span>
          </div>
        </div>
      ),
    },
    { id: 'department', header: 'Departamento', sortValue: (p) => p.department, cell: (p) => p.department, hideBelow: 'md' },
    { id: 'role', header: 'Perfil', sortValue: (p) => p.role, cell: (p) => p.role, hideBelow: 'sm' },
    { id: 'access', header: 'Acessos', align: 'right', sortValue: (p) => p.access.length, cell: (p) => <span className="tabular">{p.access.length}</span>, hideBelow: 'lg' },
    { id: 'last', header: 'Último acesso', sortValue: (p) => p.lastAccess ?? '', cell: (p) => <span className="text-muted-foreground">{formatRelative(p.lastAccess)}</span>, hideBelow: 'xl' },
    { id: 'status', header: 'Situação', sortValue: (p) => p.status, cell: (p) => <Status tone={personStatusMeta[p.status].tone}>{personStatusMeta[p.status].label}</Status> },
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5">
      <PageHeader
        eyebrow="Administração"
        title="Pessoas"
        description="Usuários com acesso ao Lastro. Perfis e permissões são definidos por pessoa."
        actions={<Button render={<Link href="/admin/pessoas/nova" />}><UserPlus /> Nova pessoa</Button>}
      />
      <FilterBar model="a" fields={fields} values={values} onValuesChange={setValues} />
      <DataTable
        caption="Pessoas cadastradas"
        rows={rows}
        columns={columns}
        getRowId={(p) => p.id}
        selected={selected}
        onSelectedChange={setSelected}
        onRowClick={(p) => router.push(`/admin/pessoas/${p.id}`)}
        empty={
          people.length === 0 ? (
            <EmptyState title="Nenhuma pessoa cadastrada" description="Convide a primeira pessoa para usar o sistema." action={<Button render={<Link href="/admin/pessoas/nova" />}><UserPlus /> Nova pessoa</Button>} />
          ) : (
            <EmptyState filtered onClear={() => setValues({})} />
          )
        }
        bulkActions={(ids) => (
          <>
            <Button size="sm" variant="outline" className="bg-card" onClick={() => { setPeopleStatus(ids, 'ativo'); setSelected(new Set()); toast.success(`${ids.length} ativadas`) }}><CheckCircle2 /> Ativar</Button>
            <Button size="sm" variant="outline" className="bg-card" onClick={() => { setPeopleStatus(ids, 'bloqueado'); setSelected(new Set()); toast.success(`${ids.length} bloqueadas`) }}><Ban /> Bloquear</Button>
            <Button size="sm" variant="destructive" onClick={() => setToDelete(ids)}><Trash2 /> Excluir</Button>
          </>
        )}
        rowActions={(p) => (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Ações para ${p.name}`} />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => router.push(`/admin/pessoas/${p.id}/editar`)}><Pencil /> Editar</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/admin/acessos?pessoa=${p.id}`)}><KeyRound /> Gerenciar acessos</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setPeopleStatus([p.id], p.status === 'bloqueado' ? 'ativo' : 'bloqueado'); toast.success(p.status === 'bloqueado' ? 'Acesso liberado' : 'Acesso bloqueado') }}>
                <Ban /> {p.status === 'bloqueado' ? 'Desbloquear' : 'Bloquear'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setToDelete([p.id])}><Trash2 /> Excluir</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={toDelete?.length === 1 ? `Excluir ${people.find((p) => p.id === toDelete[0])?.name}?` : `Excluir ${toDelete?.length} pessoas?`}
        description="A pessoa perde o acesso imediatamente. O histórico de ações é mantido para auditoria."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          if (!toDelete) return
          deletePeople(toDelete)
          setSelected(new Set())
          toast.success(toDelete.length === 1 ? 'Pessoa excluída' : `${toDelete.length} pessoas excluídas`)
          setToDelete(null)
        }}
      />
    </div>
  )
}
