import { useState, useEffect, useCallback } from 'react'
import api from '../api'
import { Monitor, Cloud, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'

const BADGE = { rh: 'badge-rh', actu: 'badge-actu', urgent: 'badge-urgent', event: 'badge-event' }

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="text-right">
      <div className="text-2xl md:text-3xl font-semibold tabular-nums text-white">
        {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div className="text-xs text-slate-400 mt-0.5 capitalize">
        {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>
    </div>
  )
}

function Weather() {
  const [weather, setWeather] = useState(null)
  useEffect(() => {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=-18.91&longitude=47.54&current=temperature_2m,weathercode&timezone=Indian/Antananarivo')
      .then(r => r.json())
      .then(d => setWeather(d.current))
      .catch(() => {})
  }, [])

  const desc = (code) => {
    if (!code && code !== 0) return ''
    if (code === 0) return 'Ensoleillé'
    if (code <= 3)  return 'Nuageux'
    if (code <= 67) return 'Pluvieux'
    return 'Orageux'
  }

  return weather ? (
    <div className="flex items-center gap-3">
      <Cloud size={22} className="text-slate-400" />
      <div>
        <div className="text-xl font-semibold text-white">{Math.round(weather.temperature_2m)}°C</div>
        <div className="text-xs text-slate-400">{desc(weather.weathercode)}</div>
      </div>
    </div>
  ) : null
}

export default function Kiosk() {
  const [posts,   setPosts]   = useState([])
  const [alerts,  setAlerts]  = useState([])
  const [current, setCurrent] = useState(0)

  const fetchData = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([api.get('/posts'), api.get('/alerts')])
      setPosts(p.data)
      setAlerts(a.data)
    } catch {}
  }, [])

  useEffect(() => {
    fetchData()
    const refresh = setInterval(fetchData, 5 * 60 * 1000)
    return () => clearInterval(refresh)
  }, [fetchData])

  useEffect(() => {
    if (posts.length < 2) return
    const t = setInterval(() => setCurrent(c => (c + 1) % posts.length), 6000)
    return () => clearInterval(t)
  }, [posts.length])

  const tickerText = alerts.map(a => `⚡ ${a.message}`).join('   •   ')

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col select-none">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-slate-800/60 bg-slate-900/60 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-600/30 flex items-center justify-center">
            <Monitor size={16} className="text-indigo-400" />
          </div>
          <span className="text-sm font-semibold text-white uppercase tracking-wide">InfoBoard Pro</span>
        </div>
        <Weather />
        <Clock />
      </header>

      {/* Slide area */}
      <main className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/20 via-transparent to-slate-950 pointer-events-none" />

        {posts.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-slate-600 text-lg animate-pulse">Chargement des annonces...</p>
          </div>
        ) : (
          posts.map((post, i) => (
            <div
              key={post.id}
              className={`absolute inset-0 p-6 md:p-12 flex flex-col justify-center transition-all duration-700 ${i === current ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
            >
              <span className={`${BADGE[post.category_slug] || 'badge-actu'} mb-5 w-fit text-sm px-3 py-1`}>
                {post.category_label}
              </span>
              <h2 className="text-2xl md:text-5xl font-semibold text-white leading-tight mb-4 max-w-4xl">
                {post.title}
              </h2>
              {post.body && (
                <p className="text-slate-400 text-base md:text-xl leading-relaxed max-w-2xl">{post.body}</p>
              )}
            </div>
          ))
        )}

        {/* Dots */}
        {posts.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {posts.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`transition-all duration-300 rounded-full ${i === current ? 'w-6 h-2 bg-indigo-400' : 'w-2 h-2 bg-slate-600 hover:bg-slate-500'}`}
              />
            ))}
          </div>
        )}

        {/* Counter */}
        {posts.length > 0 && (
          <div className="absolute top-4 right-4 text-xs text-slate-700 tabular-nums">
            {current + 1} / {posts.length}
          </div>
        )}
      </main>

      {/* Ticker */}
      {alerts.length > 0 && (
        <div className="bg-red-950/60 border-t border-red-800/40 overflow-hidden flex">
          <div className="shrink-0 px-4 py-2.5 bg-red-700 text-white text-xs font-bold uppercase tracking-widest flex items-center">
            Urgent
          </div>
          <div className="flex-1 overflow-hidden py-2.5 px-4">
            <div className="flex whitespace-nowrap animate-ticker">
              <span className="text-red-300 text-sm mr-24">{tickerText}</span>
              <span className="text-red-300 text-sm mr-24">{tickerText}</span>
            </div>
          </div>
        </div>
      )}

      {/* Lien admin discret */}
      <Link to="/login" className="absolute bottom-14 right-3 p-2 text-slate-800 hover:text-slate-600 transition-colors" title="Admin">
        <Lock size={13} />
      </Link>
    </div>
  )
}
