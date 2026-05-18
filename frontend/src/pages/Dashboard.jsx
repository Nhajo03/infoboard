import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import { FileText, AlertTriangle, Monitor, Plus, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ posts: 0, alerts: 0 })

  useEffect(() => {
    Promise.all([api.get('/posts'), api.get('/alerts')])
      .then(([p, a]) => setStats({ posts: p.data.length, alerts: a.data.length }))
      .catch(() => {})
  }, [])

  const cards = [
    { label: 'Annonces actives',  value: stats.posts,  icon: FileText,      color: 'indigo', to: '/admin/posts' },
    { label: 'Alertes urgentes',  value: stats.alerts, icon: AlertTriangle, color: 'red',    to: '/admin/alerts' },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-semibold text-white">Tableau de bord</h1>
        <p className="text-slate-500 text-sm mt-1">Bonjour, {user?.username} 👋</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, to }, i) => (
          <Link key={label} to={to}
            className="card p-6 hover:border-slate-600/50 transition-all group animate-slide-up"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl border ${color === 'indigo' ? 'bg-indigo-600/10 text-indigo-400 border-indigo-600/20' : 'bg-red-600/10 text-red-400 border-red-600/20'}`}>
                <Icon size={20} />
              </div>
              <ArrowRight size={16} className="text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all" />
            </div>
            <div className="text-3xl font-semibold text-white mb-1">{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
          </Link>
        ))}
      </div>

      <div className="card p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wide mb-4">Actions rapides</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/posts"  className="btn-primary"><Plus size={16} /> Nouvelle annonce</Link>
          <Link to="/admin/alerts" className="btn-secondary"><AlertTriangle size={16} /> Ajouter une alerte</Link>
          <a href="/" target="_blank" className="btn-secondary"><Monitor size={16} /> Voir le kiosque</a>
        </div>
      </div>
    </div>
  )
}
