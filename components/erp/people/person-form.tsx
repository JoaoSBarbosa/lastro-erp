'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { useErp } from '@/lib/erp/store'
import type { Person, PersonRole } from '@/lib/erp/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/erp/page-header'
import { EmptyState } from '@/components/erp/states'

const roles: { id: PersonRole; desc: string }[] = [
  { id: 'Administrador', desc: 'Acesso total, incluindo administração' },
  { id: 'Gestor', desc: 'Aprova e edita registros da sua área' },
  { id: 'Operador', desc: 'Cria e edita registros operacionais' },
  { id: 'Consulta', desc: 'Somente leitura' },
]
const departments = ['Comercial', 'Financeiro', 'Logística', 'Industrial', 'Compras', 'TI', 'Diretoria']

type Values = { name: string; email: string; document: string; phone: string; department: string; role: PersonRole }
type Errors = Partial<Record<keyof Values, string>>

function maskCpf(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}
function maskPhone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
  return d.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
}

export function PersonForm({ personId }: { personId?: string }) {
  const router = useRouter()
  const { people, savePerson } = useErp()
  const existing = personId ? people.find((p) => p.id === personId) : undefined
  const [v, setV] = useState<Values>({
    name: existing?.name ?? '',
    email: existing?.email ?? '',
    document: existing?.document ?? '',
    phone: existing?.phone ?? '',
    department: existing?.department ?? '',
    role: existing?.role ?? 'Operador',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  if (personId && !existing) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border bg-card">
        <EmptyState title="Pessoa não encontrada" description="O cadastro não existe ou foi excluído." action={<Button variant="outline" onClick={() => router.push('/admin/pessoas')}>Voltar</Button>} />
      </div>
    )
  }

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((s) => ({ ...s, [k]: val }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  function validate(): Errors {
    const e: Errors = {}
    if (v.name.trim().split(/\s+/).length < 2) e.name = 'Informe nome e sobrenome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'E-mail inválido.'
    else if (people.some((p) => p.email.toLowerCase() === v.email.toLowerCase() && p.id !== existing?.id)) e.email = 'Já existe uma pessoa com este e-mail.'
    if (v.document.replace(/\D/g, '').length !== 11) e.document = 'CPF deve ter 11 dígitos.'
    if (v.phone && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Telefone incompleto.'
    if (!v.department) e.department = 'Selecione o departamento.'
    return e
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    setSaving(true)
    const person: Person = existing
      ? { ...existing, ...v }
      : { id: `p${String(people.length + 100).padStart(3, '0')}`, ...v, status: 'pendente', createdAt: new Date().toISOString(), lastAccess: null, access: [] }
    setTimeout(() => {
      savePerson(person)
      toast.success(existing ? 'Cadastro atualizado' : 'Convite enviado', { description: existing ? person.name : `${person.email} receberá o link de acesso.` })
      router.push(`/admin/pessoas/${person.id}`)
    }, 400)
  }

  const text = (id: keyof Values, label: string, props: React.ComponentProps<'input'> = {}, onValue?: (s: string) => string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={v[id]}
        onChange={(e) => set(id, (onValue ? onValue(e.target.value) : e.target.value) as never)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        className="bg-card"
        {...props}
      />
      {errors[id] && <p id={`${id}-error`} className="text-xs font-medium text-destructive">{errors[id]}</p>}
    </div>
  )

  return (
    <form noValidate onSubmit={onSubmit} className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader
        backHref={existing ? `/admin/pessoas/${existing.id}` : '/admin/pessoas'}
        eyebrow="Pessoas"
        title={existing ? `Editar ${existing.name}` : 'Nova pessoa'}
        description={existing ? 'Alterações de perfil valem a partir do próximo acesso.' : 'A pessoa receberá um convite por e-mail para definir a senha.'}
      />
      <section aria-labelledby="sec-dados" className="grid gap-5 rounded-lg border bg-card p-5 sm:grid-cols-2">
        <h2 id="sec-dados" className="text-sm font-semibold sm:col-span-2">Dados pessoais</h2>
        <div className="sm:col-span-2">{text('name', 'Nome completo', { autoComplete: 'name' })}</div>
        {text('email', 'E-mail corporativo', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {text('document', 'CPF', { inputMode: 'numeric', placeholder: '000.000.000-00' }, maskCpf)}
        {text('phone', 'Telefone (opcional)', { inputMode: 'tel', autoComplete: 'tel', placeholder: '(00) 00000-0000' }, maskPhone)}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="department">Departamento</Label>
          <select
            id="department"
            value={v.department}
            onChange={(e) => set('department', e.target.value)}
            aria-invalid={!!errors.department}
            aria-describedby={errors.department ? 'department-error' : undefined}
            className="h-9 rounded-md border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          >
            <option value="">Selecione</option>
            {departments.map((d) => <option key={d}>{d}</option>)}
          </select>
          {errors.department && <p id="department-error" className="text-xs font-medium text-destructive">{errors.department}</p>}
        </div>
      </section>

      <fieldset className="flex flex-col gap-3 rounded-lg border bg-card p-5">
        <legend className="sr-only">Perfil de acesso</legend>
        <p className="text-sm font-semibold" aria-hidden="true">Perfil de acesso</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {roles.map((r) => (
            <label key={r.id} className={cn('flex cursor-pointer gap-3 rounded-md border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring', v.role === r.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/60')}>
              <input type="radio" name="role" value={r.id} checked={v.role === r.id} onChange={() => set('role', r.id)} className="mt-0.5 accent-primary" />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{r.id}</span>
                <span className="text-xs text-muted-foreground">{r.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={saving}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Salvando…' : existing ? 'Salvar alterações' : 'Enviar convite'}</Button>
      </div>
    </form>
  )
}
