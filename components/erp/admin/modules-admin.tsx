'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { slugify } from '@/lib/erp/format'
import type { ErpModule, IconKey, Submodule } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PageHeader } from '@/components/erp/page-header'
import { ModuleIcon } from '@/components/erp/module-icon'
import { Status } from '@/components/erp/status'
import { ConfirmDialog } from '@/components/erp/confirm-dialog'

const icons: IconKey[] = ['vendas', 'financeiro', 'estoque', 'compras', 'fiscal', 'producao', 'crm', 'logistica']

type Editing =
  | { kind: 'module'; module?: ErpModule }
  | { kind: 'sub'; moduleId: string; sub?: Submodule }
  | null

export function ModulesAdmin() {
  const { modules, saveModule, deleteModule, toggleModule, saveSubmodule, deleteSubmodule, moveSubmodule } = useErp()
  const [open, setOpen] = useState<Set<string>>(new Set([modules[0]?.id]))
  const [editing, setEditing] = useState<Editing>(null)
  const [removing, setRemoving] = useState<{ moduleId: string; subId?: string; name: string } | null>(null)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        eyebrow="Administração"
        title="Módulos e submódulos"
        description="Ative, renomeie e organize a estrutura do sistema. Módulos desativados somem do menu de todas as pessoas."
        actions={<Button onClick={() => setEditing({ kind: 'module' })}><Plus /> Novo módulo</Button>}
      />
      <ul className="flex flex-col gap-3">
        {modules.map((m) => {
          const expanded = open.has(m.id)
          return (
            <li key={m.id} className="overflow-hidden rounded-lg border bg-card">
              <div className="flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`subs-${m.id}`}
                  onClick={() => setOpen((s) => { const n = new Set(s); n.has(m.id) ? n.delete(m.id) : n.add(m.id); return n })}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronRight className={cn('size-4 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-90')} aria-hidden="true" />
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-md', m.active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                    <ModuleIcon icon={m.icon} className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{m.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{m.submodules.length} submódulos · /{m.slug}</span>
                  </span>
                </button>
                {m.availability === 'implantacao' && <Status tone="warning" className="hidden sm:inline-flex">Em implantação</Status>}
                <Switch checked={m.active} onCheckedChange={() => { toggleModule(m.id); toast.success(m.active ? `${m.name} desativado` : `${m.name} ativado`) }} aria-label={`${m.active ? 'Desativar' : 'Ativar'} ${m.name}`} />
                <Button variant="ghost" size="icon-sm" aria-label={`Editar ${m.name}`} onClick={() => setEditing({ kind: 'module', module: m })}><Pencil /></Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Excluir ${m.name}`} onClick={() => setRemoving({ moduleId: m.id, name: m.name })}><Trash2 /></Button>
              </div>
              {expanded && (
                <div id={`subs-${m.id}`} className="border-t bg-muted/30">
                  <ol className="divide-y">
                    {m.submodules.map((s, i) => (
                      <li key={s.id} className="flex items-center gap-3 py-2 pr-4 pl-14">
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className={cn('truncate text-sm', !s.active && 'text-muted-foreground line-through')}>{s.name}</span>
                          <span className="truncate text-xs text-muted-foreground">{s.description}</span>
                        </div>
                        <Switch size="sm" checked={s.active} onCheckedChange={(c) => saveSubmodule(m.id, { ...s, active: !!c })} aria-label={`Ativar ${s.name}`} />
                        <div className="flex">
                          <Button variant="ghost" size="icon-xs" disabled={i === 0} aria-label={`Mover ${s.name} para cima`} onClick={() => moveSubmodule(m.id, s.id, -1)}><ArrowUp /></Button>
                          <Button variant="ghost" size="icon-xs" disabled={i === m.submodules.length - 1} aria-label={`Mover ${s.name} para baixo`} onClick={() => moveSubmodule(m.id, s.id, 1)}><ArrowDown /></Button>
                          <Button variant="ghost" size="icon-xs" aria-label={`Editar ${s.name}`} onClick={() => setEditing({ kind: 'sub', moduleId: m.id, sub: s })}><Pencil /></Button>
                          <Button variant="ghost" size="icon-xs" aria-label={`Excluir ${s.name}`} onClick={() => setRemoving({ moduleId: m.id, subId: s.id, name: s.name })}><Trash2 /></Button>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="border-t py-2 pl-12">
                    <Button variant="ghost" size="sm" onClick={() => setEditing({ kind: 'sub', moduleId: m.id })}><Plus /> Adicionar submódulo</Button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <EditDialog
        key={JSON.stringify(editing)}
        editing={editing}
        onClose={() => setEditing(null)}
        existingSlugs={editing?.kind === 'module' ? modules.filter((m) => m.id !== editing.module?.id).map((m) => m.slug) : (modules.find((m) => editing && 'moduleId' in editing && m.id === editing.moduleId)?.submodules ?? []).filter((s) => editing?.kind === 'sub' && s.id !== editing.sub?.id).map((s) => s.slug)}
        onSave={(name, description, icon, active) => {
          if (!editing) return
          if (editing.kind === 'module') {
            saveModule(editing.module ? { ...editing.module, name, description, icon } : { id: `m-${Date.now()}`, slug: slugify(name), name, description, icon, group: 'operacao', active, availability: 'disponivel', submodules: [] })
          } else {
            saveSubmodule(editing.moduleId, editing.sub ? { ...editing.sub, name, description } : { id: `s-${Date.now()}`, slug: slugify(name), name, description, active })
          }
          toast.success(editing.kind === 'module' ? 'Módulo salvo' : 'Submódulo salvo', { description: name })
          setEditing(null)
        }}
      />

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Excluir ${removing?.name}?`}
        description={removing?.subId ? 'Pessoas com acesso a este submódulo perderão a permissão.' : 'Todos os submódulos e permissões associadas serão removidos.'}
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          if (!removing) return
          if (removing.subId) deleteSubmodule(removing.moduleId, removing.subId)
          else deleteModule(removing.moduleId)
          toast.success(`${removing.name} excluído`)
          setRemoving(null)
        }}
      />
    </div>
  )
}

function EditDialog({
  editing,
  onClose,
  onSave,
  existingSlugs,
}: {
  editing: Editing
  onClose: () => void
  onSave: (name: string, description: string, icon: IconKey, active: boolean) => void
  existingSlugs: string[]
}) {
  const current = editing?.kind === 'module' ? editing.module : editing?.kind === 'sub' ? editing.sub : undefined
  const [name, setName] = useState(current?.name ?? '')
  const [description, setDescription] = useState(current?.description ?? '')
  const [icon, setIcon] = useState<IconKey>(editing?.kind === 'module' ? editing.module?.icon ?? 'vendas' : 'vendas')
  const [active, setActive] = useState(true)
  const [error, setError] = useState('')
  const label = editing?.kind === 'module' ? 'módulo' : 'submódulo'

  return (
    <Dialog open={editing !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim().length < 3) return setError('Use ao menos 3 caracteres.')
            if (!current && existingSlugs.includes(slugify(name))) return setError(`Já existe um ${label} com este nome.`)
            onSave(name.trim(), description.trim(), icon, active)
          }}
        >
          <DialogHeader>
            <DialogTitle>{current ? `Editar ${label}` : `Novo ${label}`}</DialogTitle>
            <DialogDescription>{current ? 'O endereço (slug) é mantido para não quebrar links.' : `O endereço será /${slugify(name) || '…'}`}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dlg-name">Nome</Label>
            <Input id="dlg-name" value={name} onChange={(e) => { setName(e.target.value); setError('') }} aria-invalid={!!error} aria-describedby={error ? 'dlg-err' : undefined} autoFocus />
            {error && <p id="dlg-err" className="text-xs font-medium text-destructive">{error}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dlg-desc">Descrição</Label>
            <Textarea id="dlg-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {editing?.kind === 'module' && (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1.5 text-sm font-medium">Ícone</legend>
              <div className="flex flex-wrap gap-1.5">
                {icons.map((k) => (
                  <label key={k} className={cn('flex size-9 cursor-pointer items-center justify-center rounded-md border has-focus-visible:ring-2 has-focus-visible:ring-ring', icon === k ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted')}>
                    <input type="radio" name="icon" className="sr-only" checked={icon === k} onChange={() => setIcon(k)} aria-label={k} />
                    <ModuleIcon icon={k} className="size-4" />
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!current && (
            <label className="flex items-center justify-between gap-3 text-sm">
              Ativar imediatamente
              <Switch checked={active} onCheckedChange={(c) => setActive(!!c)} />
            </label>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
