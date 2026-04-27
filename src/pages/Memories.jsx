import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Image as ImageIcon, Video, Plus, X, Trash2, Calendar, Maximize2, ArrowLeft, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'

// --- IndexedDB Service ---
const DB_NAME = 'DreamDB'
const STORE_NAME = 'memories'

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

const getAllMemoriesDB = async () => {
  const db = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll()
    request.onsuccess = () => {
      const data = request.result || []
      resolve(data.sort((a, b) => new Date(b.date) - new Date(a.date)))
    }
    request.onerror = () => reject(request.error)
  })
}

const saveMemoryDB = async (memory) => {
  const db = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.put(memory)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

const deleteMemoryDB = async (id) => {
  const db = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}
// ------------------------

const Memories = () => {
  const [memories, setMemories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [addType, setAddType] = useState('image') // 'image', 'video_link', 'video_local'
  const [newTitle, setNewTitle] = useState('')
  const [newVideoUrl, setNewVideoUrl] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef(null)

  // Cargar recuerdos desde IndexedDB al iniciar
  useEffect(() => {
    const loadMemories = async () => {
      try {
        const data = await getAllMemoriesDB()
        
        // Generar URLs temporales para archivos locales (Blob/File)
        const memoriesWithUrls = data.map(m => {
          if (m.type === 'video_local' && m.fileBlob) {
            return { ...m, objectUrl: URL.createObjectURL(m.fileBlob) }
          }
          return m
        })
        
        setMemories(memoriesWithUrls)
      } catch (e) {
        console.error("Error loading memories:", e)
      } finally {
        setIsLoading(false)
      }
    }
    loadMemories()

    // Cleanup object URLs on unmount
    return () => {
      memories.forEach(m => {
        if (m.objectUrl) URL.revokeObjectURL(m.objectUrl)
      })
    }
  }, [])

  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const MAX_SIZE = 1200
          let width = img.width
          let height = img.height

          if (width > height && width > MAX_SIZE) {
            height *= MAX_SIZE / width
            width = MAX_SIZE
          } else if (height > MAX_SIZE) {
            width *= MAX_SIZE / height
            height = MAX_SIZE
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL('image/jpeg', 0.8))
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    })
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsProcessing(true)
    
    try {
      if (addType === 'image' && file.type.startsWith('image/')) {
        const base64Image = await compressImage(file)
        const newMemory = {
          id: Date.now().toString(),
          type: 'image',
          url: base64Image,
          title: newTitle.trim() || 'Nuevo Recuerdo',
          date: new Date().toISOString()
        }
        await saveMemoryDB(newMemory)
        setMemories(prev => [newMemory, ...prev])
      } 
      else if (addType === 'video_local' && file.type.startsWith('video/')) {
        const newMemory = {
          id: Date.now().toString(),
          type: 'video_local',
          fileBlob: file, // Guardamos el File object directo en IndexedDB
          title: newTitle.trim() || 'Mi Video',
          date: new Date().toISOString()
        }
        await saveMemoryDB(newMemory)
        // Generar URL temporal solo para mostrar en UI
        newMemory.objectUrl = URL.createObjectURL(file)
        setMemories(prev => [newMemory, ...prev])
      }
    } catch (error) {
      console.error("Error saving file:", error)
      alert("Hubo un error al guardar el archivo. Puede que sea demasiado grande.")
    } finally {
      setIsProcessing(false)
      resetAddState()
    }
  }

  const handleVideoLinkAdd = async () => {
    if (!newVideoUrl.trim()) return

    setIsProcessing(true)
    let embedUrl = newVideoUrl
    const ytMatch = newVideoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/)
    if (ytMatch && ytMatch[1]) {
      embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`
    }

    const newMemory = {
      id: Date.now().toString(),
      type: 'video_link',
      url: embedUrl,
      title: newTitle.trim() || 'Video Web',
      date: new Date().toISOString()
    }

    try {
      await saveMemoryDB(newMemory)
      setMemories(prev => [newMemory, ...prev])
    } catch (e) {
      console.error(e)
    } finally {
      setIsProcessing(false)
      resetAddState()
    }
  }

  const resetAddState = () => {
    setIsAdding(false)
    setNewTitle('')
    setNewVideoUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (id) => {
    try {
      await deleteMemoryDB(id)
      setMemories(prev => prev.filter(m => m.id !== id))
    } catch (e) {
      console.error("Error deleting:", e)
    }
  }

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('es-ES', { 
      day: 'numeric', month: 'long', year: 'numeric' 
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-24 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col"
    >
      <div className="flex justify-between items-end mb-10 border-b border-white/10 pb-6">
        <div>
          <Link to="/home" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm uppercase tracking-widest font-medium">
            <ArrowLeft size={16} /> Volver
          </Link>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent drop-shadow-md">
            Galería de Recuerdos
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Guarda tus fotos y videos (sin límite de tamaño local).</p>
        </div>
        
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-bold transition-all shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:scale-105"
          >
            <Plus size={20} /> Añadir Recuerdo
          </button>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mb-12 overflow-hidden"
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl relative">
              <button 
                onClick={resetAddState}
                className="absolute top-6 right-6 text-white/50 hover:text-white bg-black/20 p-2 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-6">Añadir Nuevo Recuerdo</h2>
              
              <div className="flex flex-wrap gap-4 mb-6">
                <button 
                  onClick={() => setAddType('image')}
                  className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${addType === 'image' ? 'bg-pink-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
                >
                  <ImageIcon size={20} /> Foto
                </button>
                <button 
                  onClick={() => setAddType('video_local')}
                  className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${addType === 'video_local' ? 'bg-indigo-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
                >
                  <Video size={20} /> Subir Video
                </button>
                <button 
                  onClick={() => setAddType('video_link')}
                  className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${addType === 'video_link' ? 'bg-purple-500 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
                >
                  <Video size={20} /> Enlace (YouTube)
                </button>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Título de este recuerdo (Ej: Nuestro viaje)..."
                  className="w-full bg-black/20 border border-white/10 focus:border-pink-500 px-4 py-3 rounded-xl text-white placeholder:text-white/30 outline-none transition-colors"
                />

                {(addType === 'image' || addType === 'video_local') ? (
                  <div>
                    <input
                      type="file"
                      accept={addType === 'image' ? "image/*" : "video/*"}
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="hidden"
                      id="media-upload"
                      disabled={isProcessing}
                    />
                    <label 
                      htmlFor="media-upload"
                      className={`w-full border-2 border-dashed border-white/20 bg-black/10 rounded-xl p-10 flex flex-col items-center justify-center transition-colors group ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:border-pink-500 cursor-pointer'}`}
                    >
                      {isProcessing ? (
                        <Loader2 size={40} className="text-white/50 animate-spin mb-4" />
                      ) : (
                        addType === 'image' 
                          ? <ImageIcon size={40} className="text-white/30 group-hover:text-pink-400 mb-4 transition-colors" />
                          : <Video size={40} className="text-white/30 group-hover:text-indigo-400 mb-4 transition-colors" />
                      )}
                      <p className="text-gray-300 font-medium">
                        {isProcessing 
                          ? "Guardando de forma segura..." 
                          : `Haz clic para subir un ${addType === 'image' ? 'foto' : 'video'} desde tu dispositivo`}
                      </p>
                    </label>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input
                      type="text"
                      value={newVideoUrl}
                      onChange={(e) => setNewVideoUrl(e.target.value)}
                      placeholder="Pega el enlace de YouTube o TikTok aquí..."
                      className="flex-1 bg-black/20 border border-white/10 focus:border-purple-500 px-4 py-3 rounded-xl text-white placeholder:text-white/30 outline-none transition-colors"
                    />
                    <button
                      onClick={handleVideoLinkAdd}
                      disabled={!newVideoUrl.trim() || isProcessing}
                      className="px-8 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-50 text-white font-bold transition-colors flex justify-center items-center"
                    >
                      {isProcessing ? <Loader2 size={20} className="animate-spin" /> : "Guardar"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid de Recuerdos */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={40} className="text-pink-500 animate-spin" />
        </div>
      ) : memories.length === 0 && !isAdding ? (
        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
          <ImageIcon className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p className="text-xl text-gray-400 font-medium">Aún no hay recuerdos guardados.</p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          <AnimatePresence>
            {memories.map((memory) => (
              <motion.div
                key={memory.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="break-inside-avoid relative group rounded-2xl overflow-hidden bg-black/40 border border-white/10 shadow-lg"
              >
                {/* Media Content */}
                {memory.type === 'image' ? (
                  <div className="relative cursor-pointer" onClick={() => setSelectedImage(memory.url)}>
                    <img src={memory.url} alt={memory.title} className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" size={32} />
                    </div>
                  </div>
                ) : memory.type === 'video_local' ? (
                  <div className="relative w-full">
                    <video 
                      src={memory.objectUrl} 
                      controls 
                      className="w-full h-auto max-h-[400px] bg-black"
                    />
                  </div>
                ) : (
                  <div className="relative w-full pt-[56.25%]">
                    <iframe 
                      src={memory.url}
                      className="absolute top-0 left-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                )}

                {/* Info & Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 pt-12 pointer-events-none">
                  <h3 className="text-white font-bold text-lg leading-tight">{memory.title}</h3>
                  <p className="text-gray-300 text-xs mt-1 flex items-center gap-1">
                    <Calendar size={12} /> {formatDate(memory.date)}
                  </p>
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(memory.id)}
                  className="absolute top-3 right-3 text-white/50 hover:text-red-500 bg-black/40 hover:bg-black/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-md z-10"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Lightbox Modal para Imágenes */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <button 
              className="absolute top-6 right-6 text-white/50 hover:text-white p-2 rounded-full transition-colors"
            >
              <X size={32} />
            </button>
            <motion.img 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selectedImage} 
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" 
              onClick={(e) => e.stopPropagation()} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Memories