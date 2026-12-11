'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Network,
  Palette,
  BookOpen,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useErp } from '@/lib/erp/store'
import { groupLabels } from '@/lib/erp/catalog'
import type { ErpModule } from '@/lib/erp/types'
import { ModuleIcon } from '@/components/erp/module-icon'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const adminLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/admin/pessoas', label: 'Pessoas', icon: Users },
  { href: '/admin/modulos', label: 'Estrutura de módulos', icon: Network },
  { href: '/admin/acessos', label: 'Acessos', icon: KeyRound },
  { href: '/sistema/componentes', label: 'Componentes', icon: Palette },
  { href: '/sistema/como-foi-feito', label: 'Como foi feito', icon: BookOpen },
]

const spring = { type: 'spring', stiffness: 520, damping: 40, mass: 0.8 } as const

export function SidebarBrand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 flex-col justify-end gap-0.5 rounded-md bg-sidebar-accent p-1.5"
      >
        <span className="h-0.5 w-3 rounded-full bg-sidebar-foreground/50" />
        <span className="h-0.5 w-4 rounded-full bg-sidebar-foreground/70" />
        <span className="h-1 w-5 rounded-full bg-sidebar-primary" />
      </span>
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-tight text-sidebar-accent-foreground">Lastro</span>
          <span className="mt-1 text-[11px] text-sidebar-muted">Grupo Aurora · Matriz</span>
        </span>
      )}
    </Link>
  )
}

function ActivePill() {
  return (
    <motion.span
      layoutId="sidebar-active"
      transition={spring}
      className="absolute inset-0 -z-10 rounded-md bg-sidebar-accent"
      aria-hidden="true"
    >
      <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-sidebar-primary" />
    </motion.span>
  )
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  collapsed,
}: {
  href: string
  label: string
  icon: LucideIcon
  active: boolean
  collapsed: boolean
}) {
  const link = (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative isolate flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring',
        active ? 'text-sidebar-accent-foreground' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
        collapsed && 'justify-center px-0',
      )}
    >
      {active && <ActivePill />}
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
    </Link>
  )
  if (!collapsed) return link
  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

function CollapsedModule({ module, active, pathname }: { module: ErpModule; active: boolean; pathname: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={module.name}
        className={cn(
          'relative isolate flex h-8 w-full items-center justify-center rounded-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring',
          active ? 'text-sidebar-accent-foreground' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60',
        )}
      >
        {active && <ActivePill />}
        <ModuleIcon icon={module.icon} className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start" sideOffset={10} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{module.name}</DropdownMenuLabel>
          {module.submodules
            .filter((s) => s.active)
            .map((s) => {
              const href = `/${module.slug}/${s.slug}`
              return (
                <DropdownMenuItem
                  key={s.id}
                  render={<Link href={href} />}
                  className={cn(pathname.startsWith(href) && 'font-medium text-primary')}
                >
                  {s.name}
                </DropdownMenuItem>
              )
            })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ExpandedModule({
  module,
  active,
  open,
  onToggle,
  pathname,
}: {
  module: ErpModule
  active: boolean
  open: boolean
  onToggle: () => void
  pathname: string
}) {
  const subs = module.submodules.filter((s) => s.active)
  const overviewActive = pathname === `/${module.slug}`
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          'relative isolate flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring',
          active ? 'text-sidebar-accent-foreground' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
        )}
      >
        <ModuleIcon icon={module.icon} className={cn('size-4 shrink-0', active && 'text-sidebar-primary')} />
        <span className="flex-1 truncate">{module.name}</span>
        <motion.span animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.18 }} className="text-sidebar-muted">
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="ml-[18px] overflow-hidden border-l border-sidebar-border pl-2"
          >
            <li className="pt-0.5">
              <SubLink href={`/${module.slug}`} label="Visão geral" active={overviewActive} />
            </li>
            {subs.map((s) => {
              const href = `/${module.slug}/${s.slug}`
              return (
                <li key={s.id}>
                  <SubLink href={href} label={s.name} active={pathname === href || pathname.startsWith(`${href}/`)} />
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

function SubLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative isolate flex h-7 items-center rounded-md px-2.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring',
        active
          ? 'font-medium text-sidebar-accent-foreground'
          : 'text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
      )}
    >
      {active && <ActivePill />}
      <span className="truncate">{label}</span>
    </Link>
  )
}

export function SidebarNav({ collapsed, id = 'desktop' }: { collapsed: boolean; id?: string }) {
  return (
    <LayoutGroup id={id}>
      <SidebarNavInner collapsed={collapsed} />
    </LayoutGroup>
  )
}

function SidebarNavInner({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname()
  const { modules } = useErp()
  const activeModuleSlug = pathname.split('/')[1]

  const [openModules, setOpenModules] = useState<Set<string>>(() => new Set([activeModuleSlug]))
  const [closedGroups, setClosedGroups] = useState<Set<string>>(() => new Set())
  const [lastSlug, setLastSlug] = useState(activeModuleSlug)

  if (lastSlug !== activeModuleSlug) {
    setLastSlug(activeModuleSlug)
    if (!openModules.has(activeModuleSlug)) setOpenModules(new Set([...openModules, activeModuleSlug]))
  }

  const toggle = (set: Set<string>, key: string) => {
    const next = new Set(set)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  }

  const visible = modules.filter((m) => m.active)
  const groups = (['operacao', 'gestao'] as const).map((g) => ({ id: g, modules: visible.filter((m) => m.group === g) }))

  return (
    <nav aria-label="Navegação principal" className="flex flex-col gap-5">
      <ul className="flex flex-col gap-0.5">
        <li>
          <NavLink href="/" label="Início" icon={LayoutDashboard} active={pathname === '/'} collapsed={collapsed} />
        </li>
        <li>
          <NavLink href="/modulos" label="Todos os módulos" icon={LayoutGrid} active={pathname === '/modulos'} collapsed={collapsed} />
        </li>
      </ul>

      {groups.map((group) =>
        group.modules.length === 0 ? null : (
          <div key={group.id} className="flex flex-col gap-1">
            {collapsed ? (
              <div className="mx-auto h-px w-6 bg-sidebar-border" aria-hidden="true" />
            ) : (
              <button
                type="button"
                onClick={() => setClosedGroups((s) => toggle(s, group.id))}
                aria-expanded={!closedGroups.has(group.id)}
                className="flex h-6 items-center justify-between rounded px-2.5 text-[11px] font-semibold tracking-wider text-sidebar-muted uppercase outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                {groupLabels[group.id]}
                <motion.span animate={{ rotate: closedGroups.has(group.id) ? -90 : 0 }} transition={{ duration: 0.18 }}>
                  <ChevronDown className="size-3" aria-hidden="true" />
                </motion.span>
              </button>
            )}
            <AnimatePresence initial={false}>
              {(collapsed || !closedGroups.has(group.id)) && (
                <motion.ul
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                  className="flex flex-col gap-0.5 overflow-hidden"
                >
                  {group.modules.map((m) =>
                    collapsed ? (
                      <li key={m.id}>
                        <CollapsedModule module={m} active={activeModuleSlug === m.slug} pathname={pathname} />
                      </li>
                    ) : (
                      <ExpandedModule
                        key={m.id}
                        module={m}
                        active={activeModuleSlug === m.slug}
                        open={openModules.has(m.slug)}
                        onToggle={() => setOpenModules((s) => toggle(s, m.slug))}
                        pathname={pathname}
                      />
                    ),
                  )}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        ),
      )}

      <div className="flex flex-col gap-1">
        {collapsed ? (
          <div className="mx-auto h-px w-6 bg-sidebar-border" aria-hidden="true" />
        ) : (
          <p className="px-2.5 text-[11px] font-semibold tracking-wider text-sidebar-muted uppercase">Administração</p>
        )}
        <ul className="flex flex-col gap-0.5">
          {adminLinks.map((l) => (
            <li key={l.href}>
              <NavLink {...l} active={pathname.startsWith(l.href)} collapsed={collapsed} />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export function AppSidebar() {
  const { sidebarCollapsed: collapsed, setSidebarCollapsed } = useErp()
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 256 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex"
    >
      <div className={cn('flex h-14 items-center px-3', collapsed ? 'justify-center' : 'justify-between pl-4')}>
        <SidebarBrand collapsed={collapsed} />
      </div>
      <div className={cn('flex-1 overflow-x-hidden overflow-y-auto py-3', collapsed ? 'px-2' : 'px-3')}>
        <SidebarNav collapsed={collapsed} />
      </div>
      <div className={cn('border-t border-sidebar-border p-2', collapsed && 'flex justify-center')}>
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          className={cn(
            'flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px] text-sidebar-muted outline-none transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring',
            collapsed ? 'w-8 justify-center px-0' : 'w-full',
          )}
          aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          {!collapsed && <span>Recolher menu</span>}
        </button>
      </div>
    </motion.aside>
  )
}
