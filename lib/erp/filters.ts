export type RangeValue = { from?: string; to?: string }
export type FilterValue = string | string[] | RangeValue | undefined
export type FilterValues = Record<string, FilterValue>

type Base = { id: string; label: string; group?: string; primary?: boolean }

export type FilterField =
  | (Base & { type: 'text'; placeholder?: string })
  | (Base & { type: 'select'; options: string[]; dependsOn?: never })
  | (Base & { type: 'dependent'; dependsOn: string; optionsFor: (parent: string | undefined) => string[] })
  | (Base & { type: 'multi'; options: string[] })
  | (Base & { type: 'autocomplete'; options: string[]; placeholder?: string })
  | (Base & { type: 'daterange' })
  | (Base & { type: 'numrange'; prefix?: string })

export type FilterPreset = { id: string; name: string; values: FilterValues }

export function isActive(v: FilterValue) {
  if (v === undefined || v === '') return false
  if (Array.isArray(v)) return v.length > 0
  if (typeof v === 'object') return Boolean(v.from || v.to)
  return true
}

export function countActive(values: FilterValues, fields: FilterField[]) {
  return fields.filter((f) => isActive(values[f.id])).length
}

const fmtDate = (iso: string) => iso.split('-').reverse().join('/')

export function describe(field: FilterField, v: FilterValue): string {
  if (Array.isArray(v)) return v.length <= 2 ? v.join(', ') : `${v.slice(0, 2).join(', ')} +${v.length - 2}`
  if (typeof v === 'object' && v) {
    const isDate = field.type === 'daterange'
    const f = (x?: string) => (x ? (isDate ? fmtDate(x) : `${field.type === 'numrange' && field.prefix ? field.prefix + ' ' : ''}${x}`) : '')
    if (v.from && v.to) return `${f(v.from)} – ${f(v.to)}`
    if (v.from) return `a partir de ${f(v.from)}`
    return `até ${f(v.to)}`
  }
  return String(v ?? '')
}

export function clearField(values: FilterValues, fields: FilterField[], id: string): FilterValues {
  const next = { ...values, [id]: undefined }
  fields.forEach((f) => {
    if (f.type === 'dependent' && f.dependsOn === id) next[f.id] = undefined
  })
  return next
}

/* Predicados de comparação usados pelas listagens */
export const match = {
  text: (hay: string[], v: FilterValue) => !isActive(v) || hay.some((h) => h.toLowerCase().includes(String(v).toLowerCase())),
  eq: (value: string, v: FilterValue) => !isActive(v) || value === v,
  oneOf: (value: string, v: FilterValue) => !isActive(v) || (v as string[]).includes(value),
  date: (iso: string, v: FilterValue) => {
    if (!isActive(v)) return true
    const r = v as RangeValue
    const d = iso.slice(0, 10)
    return (!r.from || d >= r.from) && (!r.to || d <= r.to)
  },
  num: (n: number, v: FilterValue) => {
    if (!isActive(v)) return true
    const r = v as RangeValue
    return (!r.from || n >= Number(r.from)) && (!r.to || n <= Number(r.to))
  },
}
