import { NavLink, Outlet } from 'react-router-dom'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium ${isActive ? 'text-red-600' : 'text-slate-600 hover:text-slate-900'}`

export function Layout() {
  return (
    <div className="min-h-svh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <NavLink to="/" className="text-base font-semibold text-slate-900">
            Doação de Sangue
          </NavLink>
          <nav className="flex gap-5">
            <NavLink to="/" end className={linkClass}>
              Agendar
            </NavLink>
            <NavLink to="/cancelar" className={linkClass}>
              Cancelar agendamento
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
