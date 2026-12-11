'use client'

import { useId } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import type { FilterField, FilterValue, FilterValues, RangeValue } from '@/lib/erp/filters'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'

const ALL = '__all__'

export function FilterControl({
  field,
  values,
  onChange,
  showLabel = true,
  className,
}: {
  field: FilterField
  values: FilterValues
  onChange: (id: string, v: FilterValue) => void
  showLabel?: boolean
  className?: string
}) {
  const id = useId()
  const value = values[field.id]
  const set = (v: FilterValue) => onChange(field.id, v)

  let control: React.ReactNode
  switch (field.type) {
    case 'text':
      control = (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={id}
            value={(value as string) ?? ''}
            onChange={(e) => set(e.target.value)}
            placeholder={field.placeholder}
            className="bg-card pl-8"
            aria-label={showLabel ? undefined : field.label}
          />
        </div>
      )
      break
    case 'select':
    case 'dependent': {
      const parent = field.type === 'dependent' ? (values[field.dependsOn] as string | undefined) : undefined
      const options = field.type === 'dependent' ? field.optionsFor(parent) : field.options
      const disabled = field.type === 'dependent' && !parent
      control = (
        <Select value={(value as string) || ALL} onValueChange={(v) => set(v === ALL ? undefined : (v as string))} disabled={disabled}>
          <SelectTrigger id={id} className="w-full bg-card" aria-label={showLabel ? undefined : field.label}>
            <SelectValue>
              {(v: string) => (v === ALL ? (disabled ? 'Selecione a categoria' : 'Todos') : v)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
      break
    }
    case 'multi': {
      const selected = (value as string[]) ?? []
      control = (
        <Popover>
          <PopoverTrigger
            id={id}
            aria-label={showLabel ? undefined : field.label}
            className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-2.5 text-sm outline-none hover:border-ring/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className={cn('truncate', selected.length === 0 && 'text-muted-foreground')}>
              {selected.length === 0 ? 'Todos' : selected.length === 1 ? selected[0] : `${selected.length} selecionados`}
            </span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 gap-0 p-1">
            <ul role="group" aria-label={field.label} className="flex flex-col">
              {field.options.map((o) => {
                const checked = selected.includes(o)
                return (
                  <li key={o}>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => set(checked ? selected.filter((s) => s !== o) : [...selected, o])}
                      />
                      {o}
                    </label>
                  </li>
                )
              })}
            </ul>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => set([])}
                className="mt-1 w-full rounded-md border-t px-2 py-1.5 text-left text-xs text-muted-foreground hover:text-foreground"
              >
                Limpar seleção
              </button>
            )}
          </PopoverContent>
        </Popover>
      )
      break
    }
    case 'autocomplete':
      control = (
        <Combobox items={field.options} value={(value as string) ?? null} onValueChange={(v) => set((v as string | null) ?? undefined)}>
          <ComboboxInput id={id} placeholder={field.placeholder ?? 'Digite para buscar'} showClear={Boolean(value)} className="w-full bg-card" />
          <ComboboxContent>
            <ComboboxEmpty>Nenhuma opção encontrada.</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      )
      break
    case 'daterange':
    case 'numrange': {
      const r = (value as RangeValue) ?? {}
      const type = field.type === 'daterange' ? 'date' : 'number'
      const update = (k: 'from' | 'to', v: string) => {
        const next = { ...r, [k]: v || undefined }
        set(next.from || next.to ? next : undefined)
      }
      control = (
        <div className="flex items-center gap-1.5" role="group" aria-labelledby={`${id}-label`}>
          <Input
            id={id}
            type={type}
            inputMode={type === 'number' ? 'decimal' : undefined}
            value={r.from ?? ''}
            onChange={(e) => update('from', e.target.value)}
            placeholder={type === 'number' ? 'Mín.' : undefined}
            aria-label={`${field.label}: de`}
            className="min-w-0 bg-card tabular"
          />
          <span className="text-xs text-muted-foreground" aria-hidden="true">
            a
          </span>
          <Input
            type={type}
            inputMode={type === 'number' ? 'decimal' : undefined}
            value={r.to ?? ''}
            onChange={(e) => update('to', e.target.value)}
            placeholder={type === 'number' ? 'Máx.' : undefined}
            aria-label={`${field.label}: até`}
            className="min-w-0 bg-card tabular"
          />
        </div>
      )
      break
    }
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {showLabel && (
        <Label htmlFor={id} id={`${id}-label`} className="text-xs font-medium text-muted-foreground">
          {field.label}
          {field.type === 'numrange' && field.prefix && <span className="font-normal"> ({field.prefix})</span>}
        </Label>
      )}
      {control}
    </div>
  )
}

export function CheckMark() {
  return <Check className="size-4" aria-hidden="true" />
}
