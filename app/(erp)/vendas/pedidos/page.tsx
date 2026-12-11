import { OrdersList } from '@/components/erp/sales/orders-list'
import type { FilterModel } from '@/components/erp/filters/filter-bar'

export const metadata = { title: 'Pedidos de venda' }

export default async function Page({ searchParams }: { searchParams: Promise<{ filtros?: string }> }) {
  const { filtros } = await searchParams
  const model: FilterModel = filtros === 'b' || filtros === 'c' ? filtros : 'a'
  return <OrdersList initialModel={model} />
}
