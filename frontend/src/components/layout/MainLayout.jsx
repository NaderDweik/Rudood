import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import AppHeader from './AppHeader'

/**
 * Stitch shell: shared AppHeader + side nav + main content.
 */
export default function MainLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-clay-bg lg:h-screen">
      <AppHeader onMenuClick={() => setMobileNavOpen(true)} />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <Sidebar
          mobile
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-clay-bg">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
