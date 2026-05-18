import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Monitor, Eye, EyeOff, LogIn } from 'lucide-react'

export default function Login() {
  const { login, loading, error, setError } = useAuth()
  const navigate = useNavigate()
  const [form,   setForm]   = useState({ username: '', password: '' })
  const [showPw, setShowPw] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(form.username, form.password)
    if (ok) navigate('/admin')
  }

  const set = (k) => (e) => { setError(''); setForm(p => ({ ...p, [k]: e.target.value })) }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-900/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-600/30 mb-4">
            <Monitor size={24} className="text-indigo-400" />
          </div>
          <h1 className="text-xl font-semibold text-white">InfoBoard Pro</h1>
          <p className="text-sm text-slate-500 mt-1">Interface d'administration</p>
        </div>

        <div className="card p-6 animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Identifiant</label>
              <input className="input" type="text" placeholder="admin" value={form.username} onChange={set('username')} autoFocus required />
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <input className="input pr-10" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={set('password')} required />
                <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/50 rounded-lg px-3 py-2">{error}</p>
            )}

            <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
              {loading
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <LogIn size={16} />}
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-xs text-slate-600 text-center mt-4">
            Identifiant : <span className="text-slate-400">Nom d'admin</span> — Mot de passe : <span className="text-slate-400">admin123</span>
          </p>
        </div>

        <p className="text-center mt-6">
          <a href="/" className="text-sm text-slate-600 hover:text-slate-400 transition-colors">← Retour au kiosque</a>
        </p>
      </div>
    </div>
  )
}
