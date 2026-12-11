import { PersonForm } from '@/components/erp/people/person-form'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PersonForm personId={id} />
}
