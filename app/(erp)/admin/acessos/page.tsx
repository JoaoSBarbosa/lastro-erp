import { AccessManager } from '@/components/erp/admin/access-manager'

export const metadata = { title: 'Gestão de acessos' }

export default async function Page({ searchParams }: { searchParams: Promise<{ pessoa?: string }> }) {
  const { pessoa } = await searchParams
  return <AccessManager key={pessoa ?? 'default'} initialPersonId={pessoa} />
}
