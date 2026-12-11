import { PersonDetail } from '@/components/erp/people/person-detail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PersonDetail id={id} />
}
