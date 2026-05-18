import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Monitor, LayoutDashboard, FileText, AlertTriangle, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/admin',        label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/posts',  label: 'Annonces',         icon: FileText },
  { to: '/admin/alerts', label: 'Alertes urgentes', icon: AlertTriangle },
]

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700/50">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <Monitor size={16} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">InfoBoard Pro</p>
          <p className="text-xs text-slate-500">Administration</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to} to={to} end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
              }`
            }
          >
            <Icon size={16} />{label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700/50">
        <a href="/" target="_blank" className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
          <Monitor size={14} /> Voir le kiosque
        </a>
      </div>

      <div className="p-4 border-t border-slate-700/50 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-white">{user?.username}</p>
          <p className="text-xs text-slate-500">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all" title="Déconnexion">
          <LogOut size={16} />
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 border-r border-slate-700/50 shrink-0">
        <SidebarContent onClose={() => {}} />
      </aside>

      {/* Sidebar mobile */}
      {open && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="relative w-64 flex flex-col bg-slate-900 border-r border-slate-700/50">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white">
              <X size={18} />
            </button>
            <SidebarContent onClose={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-700/50">
          <button onClick={() => setOpen(true)} className="p-2 text-slate-400 hover:text-white">
            <Menu size={20} />
          </button>
          <span className="text-sm font-semibold text-white">InfoBoard Pro</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
