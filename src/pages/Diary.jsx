import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Trash2, Calendar, Book, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const MOODS = ['✨', '🌟', '🥺', '🦋', '🌧️', '🔥', '🌙', '💔', '💖']

const Diary = () => {
  const [entries, setEntries] = useState(() => {
    try {
      const saved = localStorage.getItem('dream_diary')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
    }
  })

  const [isComposing, setIsComposing] = useState(false)
  const [newEntry, setNewEntry] = useState({
    title: '',
    content: '',
    mood: '✨'
  })

  useEffect(() => {
    localStorage.setItem('dream_diary', JSON.stringify(entries))
  }, [entries])

  const handleSaveEntry = () => {
    if (!newEntry.content.trim()) return

    const entry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      title: newEntry.title.trim() || 'Querido Diario...',
      content: newEntry.content,
      mood: newEntry.mood
    }

    setEntries(prev => [entry, ...prev])
    setNewEntry({ title: '', content: '', mood: '✨' })
    setIsComposing(false)
  }

  const handleDeleteEntry = (id) => {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  const groupedEntries = entries.reduce((acc, entry) => {
    const dateObj = new Date(entry.date)
    const dateKey = dateObj.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(entry)
    return acc
  }, {})

  const formatTime = (isoString) => {
    const date = new Date(isoString)
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-24 pb-24 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto flex flex-col"
    >
      {/* Decoración de Fondo */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-amber-600/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] bg-orange-600/10 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      <div className="flex justify-between items-end mb-10 border-b border-white/10 pb-6 relative z-10">
        <div>
          <Link to="/home" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm uppercase tracking-widest font-medium">
            <ArrowLeft size={16} /> Volver al Inicio
          </Link>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300 bg-clip-text text-transparent flex items-center gap-4 drop-shadow-md">
            <Book className="w-10 h-10 text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
            Diario Secreto
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Tus pensamientos más profundos y momentos especiales.</p>
        </div>
        
        {!isComposing && (
          <button
            onClick={() => setIsComposing(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-105"
          >
            <Plus size={20} /> Escribir Hoy
          </button>
        )}
      </div>

      {/* Editor Modal / Inline */}
      <AnimatePresence>
        {isComposing && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mb-12 overflow-hidden relative z-20"
          >
            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-[0_20px_40px_rgba(0,0,0,0.5)] relative">
              <button 
                onClick={() => setIsComposing(false)}
                className="absolute top-6 right-6 text-white/50 hover:text-white bg-black/20 p-2 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="flex flex-col gap-6 max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                  <div className="flex gap-2 bg-black/40 p-2 rounded-2xl border border-white/5 flex-wrap justify-center flex-none">
                    {MOODS.map(mood => (
                      <button
                        key={mood}
                        onClick={() => setNewEntry(prev => ({ ...prev, mood }))}
                        className={`text-2xl p-2 rounded-xl transition-all ${newEntry.mood === mood ? 'bg-amber-500/20 scale-110 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'hover:bg-white/10 opacity-50 hover:opacity-100'}`}
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={newEntry.title}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Título (Opcional)"
                    className="flex-1 w-full bg-transparent border-b-2 border-white/10 focus:border-amber-500 px-4 py-3 text-2xl font-bold text-white placeholder:text-white/20 outline-none transition-colors"
                  />
                </div>

                <textarea
                  value={newEntry.content}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="¿Qué tienes en mente hoy?..."
                  rows={8}
                  className="w-full bg-black/20 border border-white/5 rounded-2xl p-6 text-lg text-gray-200 placeholder:text-white/20 focus:border-amber-500/50 outline-none transition-colors resize-none leading-relaxed"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveEntry}
                    disabled={!newEntry.content.trim()}
                    className="px-8 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:hover:bg-amber-500 text-black font-black uppercase tracking-widest transition-all shadow-lg"
                  >
                    Guardar Pensamiento
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lista de Entradas Agrupadas por Fecha */}
      <div className="space-y-12 relative z-10">
        <AnimatePresence>
          {entries.length === 0 && !isComposing ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed"
            >
              <Book className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-xl text-gray-400 font-medium">Aún no has escrito nada.</p>
              <p className="text-gray-500">Este es tu espacio seguro. Comienza a plasmar tus ideas.</p>
            </motion.div>
          ) : (
            Object.keys(groupedEntries).map((dateKey) => (
              <div key={dateKey} className="space-y-6">
                <h2 className="text-xl font-bold text-amber-500/80 sticky top-20 backdrop-blur-xl py-4 border-b border-white/5 z-20 capitalize drop-shadow-md flex items-center gap-2">
                  <Calendar size={20} /> {dateKey}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
                  {groupedEntries[dateKey].map((entry) => (
                    <motion.div
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl hover:bg-white/10 transition-colors group relative flex flex-col h-full"
                    >
                      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="text-white/30 hover:text-red-400 bg-black/40 p-2 rounded-full transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-4xl filter drop-shadow-md">{entry.mood}</span>
                        <div className="flex flex-col">
                          <h3 className="text-xl font-bold text-white capitalize pr-8">{entry.title}</h3>
                          <p className="text-xs text-amber-400/80 flex items-center gap-1 font-medium mt-1">
                            {formatTime(entry.date)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 text-gray-300 leading-relaxed whitespace-pre-wrap flex-1">
                        {entry.content}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  )
}

export default Diary
