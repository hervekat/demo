import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { IconHome, IconBox, IconCart, IconTruck, IconMore, IconChevronLeft } from './icons'

const navItems = [
  { to: '/', label: 'Accueil', icon: IconHome, end: true },
  { to: '/stock', label: 'Stock', icon: IconBox, end: false },
  { to: '/ventes', label: 'Ventes', icon: IconCart, end: false },
  { to: '/achats', label: 'Achats', icon: IconTruck, end: false },
  { to: '/plus', label: 'Plus', icon: IconMore, end: false },
]

export function PageHeader({ title, back }: { title: string; back?: boolean }) {
  const navigate = useNavigate()
  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
      {back && (
        <button
          onClick={() => navigate(-1)}
          className="-ml-1 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 active:bg-slate-100"
          aria-label="Retour"
        >
          <IconChevronLeft className="h-5 w-5" />
        </button>
      )}
      <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
    </div>
  )
}

export default function Layout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-slate-50">
      <main className="flex-1 pb-20">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-stretch justify-around">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
                  isActive ? 'text-orange-600' : 'text-slate-400'
                }`
              }
            >
              <Icon className="h-6 w-6" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
