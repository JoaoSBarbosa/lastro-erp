import { AppShell } from '@/components/erp/shell/app-shell'

export default function ErpLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>
}
