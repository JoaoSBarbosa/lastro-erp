'use client'

import { usePathname } from 'next/navigation'
import { MotionConfig, motion } from 'motion/react'
import { ErpProvider } from '@/lib/erp/store'
import { AppSidebar } from './app-sidebar'
import { AppHeader } from './app-header'

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <MotionConfig reducedMotion="user">
      <ErpProvider>
        <div className="flex min-h-dvh">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader />
            <motion.main
              key={pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="flex-1 px-4 py-6 lg:px-8 lg:py-8"
            >
              {children}
            </motion.main>
          </div>
        </div>
      </ErpProvider>
    </MotionConfig>
  )
}
