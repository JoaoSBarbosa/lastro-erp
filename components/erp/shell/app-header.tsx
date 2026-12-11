'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Fragment, useMemo, useState } from 'react'
import { Bell, CircleHelp, LogOut, Menu, Search, Settings, UserRound } from 'lucide-react'
import { useErp } from '@/lib/erp/store'
import { initials } from '@/lib/erp/format'
import { Button } from '@/components/ui/button'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { SidebarBrand, SidebarNav } from './app-sidebar'
import { ModuleIcon } from '@/components/erp/module-icon'

const staticLabels: Record<string, string> = {
  admin: 'Administração',
  pessoas: 'Pessoas',
  modulos: 'Módulos',
  acessos: 'Acessos',
  sistema: 'Sistema',
  componentes: 'Componentes',
  novo: 'Novo registro',
  nova: 'Nova pessoa',
  editar: 'Editar',
}

function useBreadcrumbs() {
  const pathname = usePathname()
  const { modules, people } = useErp()
  return useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)
    const crumbs: { href: string; label: string }[] = [{ href: '/', label: 'Início' }]
    const mod = modules.find((m) => m.slug === segments[0])
    segments.forEach((seg, i) => {
      const href = '/' + segments.slice(0, i + 1).join('/')
      let label = staticLabels[seg] ?? decodeURIComponent(seg)
      if (i === 0 && mod) label = mod.name
      if (i === 1 && mod) label = mod.submodules.find((s) => s.slug === seg)?.name ?? label
      if (i === 0 && seg === 'modulos') label = 'Todos os módulos'
      if (segments[0] === 'admin' && segments[1] === 'modulos' && i === 1) label = 'Estrutura de módulos'
      if (segments[1] === 'pessoas' && i === 2) label = people.find((p) => p.id === seg)?.name ?? label
      crumbs.push({ href, label })
    })
    return crumbs
  }, [pathname, modules, people])
}

function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const router = useRouter()
  const { modules, people } = useErp()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const subs = modules
      .filter((m) => m.active)
      .flatMap((m) =>
        m.submodules
          .filter((s) => s.active)
          .map((s) => ({ href: `/${m.slug}/${s.slug}`, label: s.name, hint: m.name, icon: m.icon })),
      )
    const persons = people.map((p) => ({ href: `/admin/pessoas/${p.id}`, label: p.name, hint: p.department, icon: null }))
    const all = [...subs, ...persons]
    return (q ? all.filter((r) => r.label.toLowerCase().includes(q) || r.hint.toLowerCase().includes(q)) : subs).slice(0, 8)
  }, [query, modules, people])

  const go = (href: string) => {
    setOpen(false)
    setQuery('')
    router.push(href)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-8 w-64 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-sm text-muted-foreground transition-colors outline-none hover:border-ring/60 focus-visible:ring-3 focus-visible:ring-ring/40 md:flex"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="flex-1 text-left">Buscar telas, pessoas…</span>
        <kbd className="rounded border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">Ctrl K</kbd>
      </button>
      <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Buscar">
        <Search />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-24 translate-y-0 gap-0 p-0 sm:max-w-lg" showCloseButton={false}>
          <DialogTitle className="sr-only">Busca global</DialogTitle>
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="size-4 text-muted-foreground" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229 && results[0]) go(results[0].href)
              }}
              placeholder="Buscar submódulos e pessoas"
              aria-label="Termo de busca"
              className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul className="max-h-80 overflow-y-auto p-1.5" role="listbox" aria-label="Resultados">
            {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Nenhum resultado para “{query}”.</li>}
            {results.map((r) => (
              <li key={r.href}>
                <button
                  type="button"
                  onClick={() => go(r.href)}
                  className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                >
                  {r.icon ? (
                    <ModuleIcon icon={r.icon} className="size-4 text-muted-foreground" />
                  ) : (
                    <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className="flex-1">{r.label}</span>
                  <span className="text-xs text-muted-foreground">{r.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function AppHeader() {
  const crumbs = useBreadcrumbs()
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur supports-backdrop-filter:bg-background/70 lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Abrir menu">
        <Menu />
      </Button>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 gap-0 border-0 bg-sidebar p-0 text-sidebar-foreground">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex h-14 items-center px-4">
            <SidebarBrand collapsed={false} />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3">
            <SidebarNav collapsed={false} id="mobile" />
          </div>
        </SheetContent>
      </Sheet>

      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1
            return (
              <Fragment key={c.href}>
                {i > 0 && <BreadcrumbSeparator className={i < crumbs.length - 2 ? 'hidden md:block' : undefined} />}
                <BreadcrumbItem className={!last && i < crumbs.length - 2 ? 'hidden md:inline-flex' : 'min-w-0'}>
                  {last ? (
                    <BreadcrumbPage className="truncate font-medium">{c.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href={c.href} />} className="truncate">
                      {c.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-1">
        <GlobalSearch />
        <Button variant="ghost" size="icon" aria-label="Ajuda" className="hidden sm:inline-flex">
          <CircleHelp />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Notificações, 3 não lidas" className="relative">
          <Bell />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-highlight" aria-hidden="true" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            className="ml-1 flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label="Menu do usuário"
          >
            {initials('Mariana Couto')}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">Mariana Couto</span>
                <span className="text-xs font-normal">m.couto@lastro.com.br</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/admin/pessoas/p001" />}>
              <UserRound /> Meu perfil
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Preferências
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <LogOut /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
