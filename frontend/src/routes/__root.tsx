import { createRootRoute, Outlet, useLocation } from '@tanstack/react-router'
import Sidebar from '../components/Sidebar'

export const Route = createRootRoute({
  component: Layout,
})

function Layout() {
  const { pathname } = useLocation()

  if (pathname.startsWith('/review/')) {
    return <Outlet />
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}