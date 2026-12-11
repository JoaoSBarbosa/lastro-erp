'use client'

import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/erp/page-header'
import { Status } from '@/components/erp/status'
import { EmptyState, ErrorState } from '@/components/erp/states'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="overflow-hidden rounded-lg border bg-card">
      <h2 className="border-b bg-muted/50 px-4 py-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
      <div className="flex flex-wrap items-start gap-4 p-5">{children}</div>
    </section>
  )
}

export function ComponentsShowcase() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader eyebrow="Sistema" title="Componentes" description="Referência dos elementos de interface usados em todas as telas do Lastro." />
      <Block title="Ações">
        <Button><Plus /> Primária</Button>
        <Button variant="secondary">Secundária</Button>
        <Button variant="outline">Contorno</Button>
        <Button variant="ghost">Discreta</Button>
        <Button variant="destructive">Destrutiva</Button>
        <Button disabled>Desabilitada</Button>
      </Block>
      <Block title="Status">
        <Status tone="success">Concluído</Status>
        <Status tone="info">Aprovado</Status>
        <Status tone="warning">Pendente</Status>
        <Status tone="danger">Vencido</Status>
        <Status tone="neutral">Rascunho</Status>
      </Block>
      <Block title="Formulário">
        <div className="flex w-full max-w-xs flex-col gap-1.5">
          <Label htmlFor="ex-1">Campo padrão</Label>
          <Input id="ex-1" placeholder="Digite aqui" className="bg-card" />
        </div>
        <div className="flex w-full max-w-xs flex-col gap-1.5">
          <Label htmlFor="ex-2">Campo com erro</Label>
          <Input id="ex-2" defaultValue="contato@" aria-invalid aria-describedby="ex-2-err" className="bg-card" />
          <p id="ex-2-err" className="text-xs font-medium text-destructive">E-mail inválido.</p>
        </div>
        <label className="flex items-center gap-2 text-sm"><Checkbox defaultChecked /> Seleção</label>
        <label className="flex items-center gap-2 text-sm"><Switch defaultChecked /> Alternância</label>
      </Block>
      <Block title="Feedback">
        <Button variant="outline" onClick={() => toast.success('Registro salvo', { description: 'PV-10482 · R$ 4.380,00' })}>Toast de sucesso</Button>
        <Button variant="outline" onClick={() => toast.error('Não foi possível salvar', { description: 'Tente novamente em instantes.' })}>Toast de erro</Button>
      </Block>
      <div className="grid gap-6 md:grid-cols-3">
        <Block title="Carregando">
          <div className="flex w-full flex-col gap-2.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </Block>
        <Block title="Vazio"><EmptyState className="w-full py-4" title="Nada por aqui" description="Nenhum registro cadastrado." /></Block>
        <Block title="Erro"><ErrorState className="w-full py-4" onRetry={() => toast('Tentando novamente…')} /></Block>
      </div>
    </div>
  )
}
