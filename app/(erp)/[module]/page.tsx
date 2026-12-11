import { ModuleOverview } from '@/components/erp/modules/module-overview'

export default async function Page({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params
  return <ModuleOverview slug={module} />
}
