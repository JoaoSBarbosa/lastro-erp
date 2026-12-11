'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Bookmark, BookmarkPlus, ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  clearField,
  countActive,
  describe,
  isActive,
  type FilterField,
  type FilterPreset,
  type FilterValue,
  type FilterValues,
} from '@/lib/erp/filters'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { FilterControl } from './filter-control'

export type FilterModel = 'a' | 'b' | 'c'

type BarProps = {
  fields: FilterField[]
  values: FilterValues
  onValuesChange: (v: FilterValues) => void
  presets?: FilterPreset[]
  model: FilterModel
}

function groupFields(fields: FilterField[]) {
  const map = new Map<string, FilterField[]>()
  fields.forEach((f) => {
    const g = f.group ?? 'Geral'
    map.set(g, [...(map.get(g) ?? []), f])
  })
  return [...map.entries()]
}

function useChange(values: FilterValues, fields: FilterField[], onValuesChange: (v: FilterValues) => void) {
  return (id: string, v: FilterValue) => {
    const base = clearField(values, fields, id)
    onValuesChange({ ...base, [id]: v })
  }
}

function PresetsMenu({
  presets,
  values,
  onApply,
}: {
  presets: FilterPreset[]
  values: FilterValues
  onApply: (v: FilterValues) => void
}) {
  const [saved, setSaved] = useState<FilterPreset[]>([])
  const all = [...presets, ...saved]
  const hasActive = Object.values(values).some(isActive)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
        <Bookmark /> <span className="hidden sm:inline">Visões salvas</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Visões salvas</DropdownMenuLabel>
          {all.map((p) => (
            <DropdownMenuItem key={p.id} onClick={() => onApply(p.values)}>
              {p.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={!hasActive}
          onClick={() => {
            const name = `Minha visão ${saved.length + 1}`
            setSaved((s) => [...s, { id: `u${s.length}`, name, values }])
            toast.success('Visão salva', { description: `“${name}” está disponível neste menu.` })
          }}
        >
          <BookmarkPlus /> Salvar filtros atuais
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Resumo discreto dos filtros aplicados, com remoção individual. */
export function ActiveFilters({
  fields,
  values,
  onValuesChange,
  className,
}: {
  fields: FilterField[]
  values: FilterValues
  onValuesChange: (v: FilterValues) => void
  className?: string
}) {
  const active = fields.filter((f) => isActive(values[f.id]))
  return (
    <AnimatePresence initial={false}>
      {active.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.18 }}
          className={cn('overflow-hidden', className)}
        >
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1 pt-3 text-xs">
            <span className="mr-1 text-muted-foreground">Aplicados:</span>
            {active.map((f, i) => (
              <span key={f.id} className="inline-flex items-center">
                <span className="inline-flex items-center gap-1 rounded-md py-0.5 pr-0.5 pl-1.5 hover:bg-muted">
                  <span className="text-muted-foreground">{f.label}:</span>
                  <span className="font-medium">{describe(f, values[f.id])}</span>
                  <button
                    type="button"
                    onClick={() => onValuesChange(clearField(values, fields, f.id))}
                    className="rounded p-0.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`Remover filtro ${f.label}`}
                  >
                    <X className="size-3" />
                  </button>
                </span>
                {i < active.length - 1 && (
                  <span className="text-border" aria-hidden="true">
                    /
                  </span>
                )}
              </span>
            ))}
            <button
              type="button"
              onClick={() => onValuesChange({})}
              className="ml-2 font-medium text-primary underline-offset-2 hover:underline"
            >
              Limpar todos
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CountLabel({ n }: { n: number }) {
  if (n === 0) return null
  return (
    <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular">
      {n}
      <span className="sr-only"> ativos</span>
    </span>
  )
}

export function FilterBar({ fields, values, onValuesChange, presets = [], model }: BarProps) {
  const primary = fields.filter((f) => f.primary)
  const secondary = fields.filter((f) => !f.primary)
  const change = useChange(values, fields, onValuesChange)
  const secondaryActive = countActive(values, secondary)

  const [expanded, setExpanded] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [draft, setDraft] = useState<FilterValues>(values)
  const changeDraft = (id: string, v: FilterValue) => setDraft((d) => ({ ...clearField(d, fields, id), [id]: v }))

  const openOverlay = () => {
    setDraft(values)
    setOverlayOpen(true)
  }
  const applyDraft = () => {
    onValuesChange(draft)
    setOverlayOpen(false)
    const n = countActive(draft, fields)
    toast(n ? `${n} ${n === 1 ? 'filtro aplicado' : 'filtros aplicados'}` : 'Filtros removidos')
  }

  const trigger =
    model === 'a' ? (
      <Button variant="outline" size="default" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded} aria-controls="mais-filtros">
        <SlidersHorizontal />
        {expanded ? 'Menos filtros' : 'Mais filtros'}
        <CountLabel n={secondaryActive} />
        <ChevronDown className={cn('transition-transform', expanded && 'rotate-180')} />
      </Button>
    ) : (
      <Button variant="outline" onClick={openOverlay} aria-haspopup="dialog">
        <SlidersHorizontal />
        {model === 'b' ? 'Filtros avançados' : 'Todos os filtros'}
        <CountLabel n={model === 'b' ? secondaryActive : countActive(values, fields)} />
      </Button>
    )

  return (
    <section aria-label="Filtros" className="rounded-lg border bg-card p-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {primary.map((f, i) => (
            <FilterControl key={f.id} field={f} values={values} onChange={change} className={i === 0 ? 'sm:col-span-2 lg:col-span-1' : undefined} />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {trigger}
          <PresetsMenu presets={presets} values={values} onApply={onValuesChange} />
        </div>
      </div>

      {model === 'a' && (
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              id="mais-filtros"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2 lg:grid-cols-4">
                {secondary.map((f) => (
                  <FilterControl key={f.id} field={f} values={values} onChange={change} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <ActiveFilters fields={fields} values={values} onValuesChange={onValuesChange} />

      {model === 'b' && (
        <Dialog open={overlayOpen} onOpenChange={setOverlayOpen}>
          <DialogContent className="gap-0 p-0 sm:max-w-2xl">
            <DialogHeader className="border-b p-4">
              <DialogTitle>Filtros avançados</DialogTitle>
              <DialogDescription>
                {countActive(draft, secondary)} de {secondary.length} critérios adicionais definidos. Os filtros principais continuam na página.
              </DialogDescription>
            </DialogHeader>
            <div className="flex max-h-[60vh] flex-col gap-5 overflow-y-auto p-4">
              {groupFields(secondary).map(([group, list]) => (
                <fieldset key={group} className="flex flex-col gap-3">
                  <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{group}</legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {list.map((f) => (
                      <FilterControl key={f.id} field={f} values={draft} onChange={changeDraft} />
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
            <DialogFooter className="m-0 flex-row items-center justify-between rounded-b-xl border-t bg-muted/50 p-3 sm:justify-between">
              <Button
                variant="ghost"
                onClick={() => setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => primary.some((p) => p.id === k))))}
              >
                Limpar
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setOverlayOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={applyDraft}>Aplicar filtros</Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {model === 'c' && (
        <Sheet open={overlayOpen} onOpenChange={setOverlayOpen}>
          <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
            <SheetHeader className="border-b">
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>
                {countActive(draft, fields) === 0
                  ? 'Nenhum filtro definido.'
                  : `${countActive(draft, fields)} ${countActive(draft, fields) === 1 ? 'filtro definido' : 'filtros definidos'} — aplique para atualizar a lista.`}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
              {groupFields(fields).map(([group, list]) => (
                <fieldset key={group} className="flex flex-col gap-3">
                  <legend className="mb-2 flex w-full items-center justify-between text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {group}
                    {countActive(draft, list) > 0 && <span className="font-normal normal-case tabular">{countActive(draft, list)} ativo(s)</span>}
                  </legend>
                  {list.map((f) => (
                    <FilterControl key={f.id} field={f} values={draft} onChange={changeDraft} />
                  ))}
                </fieldset>
              ))}
            </div>
            <SheetFooter className="flex-row justify-between border-t">
              <Button variant="ghost" onClick={() => setDraft({})}>
                Limpar tudo
              </Button>
              <Button onClick={applyDraft}>Aplicar filtros</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </section>
  )
}
