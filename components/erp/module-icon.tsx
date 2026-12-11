import {
  Boxes,
  Factory,
  FileText,
  HeartHandshake,
  Landmark,
  PackageSearch,
  ShoppingBag,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import type { IconKey } from '@/lib/erp/types'

export const moduleIcons: Record<IconKey, LucideIcon> = {
  vendas: ShoppingBag,
  financeiro: Landmark,
  estoque: Boxes,
  compras: PackageSearch,
  fiscal: FileText,
  producao: Factory,
  crm: HeartHandshake,
  logistica: Truck,
}

export const iconOptions: { value: IconKey; label: string }[] = [
  { value: 'vendas', label: 'Sacola' },
  { value: 'financeiro', label: 'Banco' },
  { value: 'estoque', label: 'Caixas' },
  { value: 'compras', label: 'Pacote' },
  { value: 'fiscal', label: 'Documento' },
  { value: 'producao', label: 'Fábrica' },
  { value: 'crm', label: 'Aperto de mãos' },
  { value: 'logistica', label: 'Caminhão' },
]

export function ModuleIcon({ icon, className }: { icon: IconKey; className?: string }) {
  const Icon = moduleIcons[icon] ?? Boxes
  return <Icon className={className} aria-hidden="true" />
}
