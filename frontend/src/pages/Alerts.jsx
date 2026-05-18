import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import { Plus, Trash2, AlertTriangle, Loader } from 'lucide-react'

export default function Alerts() {
  const [alerts,  setAlerts]  = useState([])
  const [loading, setLoading] = useState(true)
  const [form,    setForm]    = useState({ message: '', expires_at: '' })
  const [saving,  setSaving]  = useState(false)
  const [err,     setErr]     = useState('')
  const [success, setSuccess] = useState('')

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/alerts')
      setAlerts(data)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.message.trim()) { setErr('Le message est requis'); return }
    setSaving(true); setErr('')
    try {
      await api.post('/alerts', form)
      setForm({ message: '', expires_at: '' })
      setSuccess('Alerte publiée !')
      setTimeout(() => setSuccess(''), 2500)
      load()
    } catch (e) {
      setErr(e.response?.data?.error || 'Erreur serveur')
    } finally {
      setSaving(false)
    }
  }

  const del = async (id) => {
    if (!confirm('Supprimer cette alerte ?')) return
    await api.delete(`/alerts/${id}`)
    setAlerts(a => a.filter(x => x.id !== id))
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6 animate-slide-up">
        <h1 className="text-2xl font-semibold text-white">Alertes urgentes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Messages affichés en barre de défilement sur le kiosque</p>
      </div>

      <div className="card p-6 mb-6 animate-slide-up">
        <h2 className="text-sm font-medium text-slate-300 mb-4 flex items-center gap-2">
          <AlertTriangle size={15} className="text-red-400" /> Nouvelle alerte
        </h2>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Message</label>
            <input className="input" value={form.message} onChange={e => { setErr(''); setForm(p => ({ ...p, message: e.target.value })) }} placeholder="Ex : Parking fermé jusqu'au 12 mai..." />
          </div>
          <div className="w-1/2">
            <label className="label">Date d'expiration (optionnel)</label>
            <input className="input" type="date" value={form.expires_at} onChange={e => setForm(p => ({ ...p, expires_at: e.target.value }))} />
          </div>
          {err     && <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/50 rounded-lg px-3 py-2">{err}</p>}
          {success && <p className="text-sm text-green-400 bg-green-900/20 border border-green-800/50 rounded-lg px-3 py-2">{success}</p>}
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Loader size={14} className="animate-spin" /> : <Plus size={14} />}
            {saving ? 'Publication...' : "Publier l'alerte"}
          </button>
        </form>
      </div>

      <div className="animate-slide-up">
        <h2 className="text-sm font-medium text-slate-400 uppercase tracking-wide mb-3">Alertes actives</h2>
        {loading ? (
          <div className="flex justify-center py-10 text-slate-600"><Loader size={18} className="animate-spin" /></div>
        ) : alerts.length === 0 ? (
          <div className="card p-8 text-center text-slate-600 text-sm">Aucune alerte active</div>
        ) : (
          <div className="space-y-2">
            {alerts.map(a => (
              <div key={a.id} className="card p-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-0.5 p-1.5 bg-red-900/30 rounded-lg shrink-0">
                    <AlertTriangle size={14} className="text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{a.message}</p>
                    {a.expires_at && (
                      <p className="text-xs text-slate-600 mt-0.5">Expire le {new Date(a.expires_at).toLocaleDateString('fr-FR')}</p>
                    )}
                  </div>
                </div>
                <button onClick={() => del(a.id)} className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all shrink-0">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
