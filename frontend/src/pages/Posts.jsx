import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Pencil, Trash2, GripVertical, X, Save, Loader } from 'lucide-react'

const BADGE = { rh: 'badge-rh', actu: 'badge-actu', urgent: 'badge-urgent', event: 'badge-event' }

function PostCard({ post, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: post.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }

  return (
    <div ref={setNodeRef} style={style} className="card p-4 flex gap-3 items-start">
      <button {...attributes} {...listeners} className="mt-1 p-1 text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0">
        <GripVertical size={16} />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-medium text-white">{post.title}</h3>
          <span className={`${BADGE[post.category_slug] || 'badge-actu'} shrink-0`}>{post.category_label}</span>
        </div>
        {post.body && <p className="text-xs text-slate-500 line-clamp-2 mb-1">{post.body}</p>}
        {post.expires_at && (
          <p className="text-xs text-slate-600">Expire le {new Date(post.expires_at).toLocaleDateString('fr-FR')}</p>
        )}
      </div>
      <div className="flex gap-1.5 shrink-0">
        <button onClick={() => onEdit(post)} className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-900/20 rounded-lg transition-all">
          <Pencil size={14} />
        </button>
        <button onClick={() => onDelete(post.id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

function Modal({ post, categories, onClose, onSave }) {
  const [form, setForm] = useState({
    title:       post?.title       || '',
    body:        post?.body        || '',
    category_id: post?.category_id || (categories[0]?.id ?? ''),
    expires_at:  post?.expires_at  || '',
  })
  const [saving, setSaving] = useState(false)
  const [err,    setErr]    = useState('')

  const set = (k) => (e) => { setErr(''); setForm(p => ({ ...p, [k]: e.target.value })) }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { setErr('Le titre est requis'); return }
    setSaving(true)
    try {
      if (post?.id) {
        await api.put(`/posts/${post.id}`, { ...form, category_id: parseInt(form.category_id) })
      } else {
        await api.post('/posts', { ...form, category_id: parseInt(form.category_id) })
      }
      onSave()
    } catch (e) {
      setErr(e.response?.data?.error || 'Erreur serveur')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-md p-6 animate-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-white">{post?.id ? 'Modifier' : 'Nouvelle'} annonce</h2>
          <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Titre *</label>
            <input className="input" value={form.title} onChange={set('title')} placeholder="Titre de l'annonce" autoFocus />
          </div>
          <div>
            <label className="label">Texte</label>
            <textarea className="input resize-none" rows={3} value={form.body} onChange={set('body')} placeholder="Description..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Catégorie *</label>
              <select className="input" value={form.category_id} onChange={set('category_id')}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Expiration</label>
              <input className="input" type="date" value={form.expires_at} onChange={set('expires_at')} />
            </div>
          </div>
          {err && <p className="text-sm text-red-400 bg-red-900/20 border border-red-800/50 rounded-lg px-3 py-2">{err}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Annuler</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Loader size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Posts() {
  const [posts,      setPosts]      = useState([])
  const [categories, setCategories] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [modal,      setModal]      = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([api.get('/posts'), api.get('/categories')])
      setPosts(p.data)
      setCategories(c.data)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleDragEnd = async ({ active, over }) => {
    if (!over || active.id === over.id) return
    const oldIdx    = posts.findIndex(p => p.id === active.id)
    const newIdx    = posts.findIndex(p => p.id === over.id)
    const reordered = arrayMove(posts, oldIdx, newIdx)
    setPosts(reordered)
    await api.post('/posts/reorder', { order: reordered.map(p => p.id) })
  }

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette annonce ?')) return
    await api.delete(`/posts/${id}`)
    setPosts(p => p.filter(x => x.id !== id))
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-semibold text-white">Annonces</h1>
          <p className="text-sm text-slate-500 mt-0.5">Glissez-déposez pour réordonner</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('new')}>
          <Plus size={16} /> Nouvelle annonce
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-600">
          <Loader size={20} className="animate-spin mr-2" /> Chargement...
        </div>
      ) : posts.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500 mb-4">Aucune annonce pour l'instant</p>
          <button className="btn-primary mx-auto" onClick={() => setModal('new')}>
            <Plus size={16} /> Créer la première annonce
          </button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={posts.map(p => p.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {posts.map(post => (
                <PostCard key={post.id} post={post} onEdit={p => setModal(p)} onDelete={handleDelete} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {modal && (
        <Modal
          post={modal === 'new' ? null : modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
