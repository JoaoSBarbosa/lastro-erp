import { SubmoduleView } from '@/components/erp/modules/submodule-view'

export default async function Page({ params }: { params: Promise<{ module: string; sub: string }> }) {
  const { module, sub } = await params
  return <SubmoduleView moduleSlug={module} subSlug={sub} />
}
