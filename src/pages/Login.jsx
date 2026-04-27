import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, User, AlertTriangle, Key, ShieldAlert, Fingerprint, CheckCircle } from 'lucide-react'

const getVideoUrl = (name) => {
  try {
    return new URL(`../assets/${name}.mp4`, import.meta.url).href
  } catch (e) {
    return ''
  }
}

const Login = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const [videoOverlay, setVideoOverlay] = useState(null) // 'error1', 'error2', 'error3', 'success', null
  const [reactionMsg, setReactionMsg] = useState('')
  const videoRef = useRef(null)

  const CORRECT_USER = 'Dream'
  const CORRECT_PASS = 'left4dead2'

  const handleSubmit = (e) => {
    e.preventDefault()

    if (username === CORRECT_USER && password === CORRECT_PASS) {
      setReactionMsg('ACCESO CONCEDIDO: Bienvenida, Dream. Iniciando sesión...')
      setVideoOverlay('success')
    } else {
      const newAttempts = attemptsLeft - 1
      setAttemptsLeft(newAttempts)

      if (newAttempts === 2) {
        setReactionMsg('ERROR DE AUTENTICACIÓN. Te quedan 2 intentos.')
        setVideoOverlay('error1')
      } else if (newAttempts === 1) {
        setReactionMsg('ADVERTENCIA: ÚLTIMO INTENTO. Seguridad máxima activada.')
        setVideoOverlay('error2')
      } else if (newAttempts <= 0) {
        setReactionMsg('SISTEMA BLOQUEADO. Intruso detectado.')
        setVideoOverlay('error3')
      }

      // Cerrar el video de error forzosamente después de 10 segundos
      if (newAttempts > 0) {
        setTimeout(() => {
          setVideoOverlay(null)
          setReactionMsg('')
        }, 10000)
      }
    }
  }

  const handleVideoEnded = () => {
    if (videoOverlay === 'success') {
      onLoginSuccess()
    }
    // Ya no cerramos con onEnded para los errores, ahora mandan los 10 segundos fijos.
  }

  const videos = {
    error1: getVideoUrl('intento1'),
    error2: getVideoUrl('intento2'),
    error3: getVideoUrl('intento3'),
    success: getVideoUrl('pasaste')
  }

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center relative overflow-hidden font-sans text-white px-4">
      {/* Fondo inmersivo */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[60vw] h-[60vw] bg-purple-900/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[60vw] h-[60vw] bg-pink-900/10 rounded-full blur-[150px]" />
        {/* Grid animado sutil */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="bg-black/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 sm:p-10 shadow-[0_0_80px_rgba(236,72,153,0.15)] relative overflow-hidden group hover:border-white/10 transition-colors duration-500">
          
          {/* Brillo superior de la tarjeta animado */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500/50 to-transparent opacity-30 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 bg-pink-500/20 rounded-full blur-[50px] pointer-events-none group-hover:bg-pink-500/30 transition-colors duration-700" />

          <div className="flex flex-col items-center mb-8 relative z-10">
            <motion.div 
              animate={{ 
                boxShadow: attemptsLeft <= 0 ? '0 0 40px rgba(239,68,68,0.4)' : videoOverlay === 'success' ? '0 0 40px rgba(34,197,94,0.4)' : '0 0 30px rgba(236,72,153,0.3)' 
              }}
              className="w-20 h-20 rounded-full bg-black border border-white/10 flex items-center justify-center mb-6 relative"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 animate-pulse" />
              {attemptsLeft <= 0 ? (
                <ShieldAlert className="w-8 h-8 text-red-500 relative z-10" />
              ) : videoOverlay === 'success' ? (
                <CheckCircle className="w-8 h-8 text-green-400 relative z-10" />
              ) : (
                <Fingerprint className="w-8 h-8 text-purple-400 relative z-10" />
              )}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl font-black tracking-[0.3em] uppercase text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] ml-2"
            >
              LOGIN
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-pink-400/80 mt-2 text-[10px] font-bold tracking-[0.4em] uppercase"
            >
              Portal Personal
            </motion.p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10" autoComplete="off">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Identificación</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-purple-400 text-gray-500">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={attemptsLeft <= 0 || videoOverlay === 'success'}
                  autoComplete="off"
                  data-lpignore="true"
                  className="w-full bg-black/40 border border-white/5 focus:border-pink-500/50 focus:bg-white/5 focus:shadow-[0_0_15px_rgba(236,72,153,0.2)] rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-600 outline-none transition-all duration-300"
                  placeholder="Usuario"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Código de Acceso</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-purple-400 text-gray-500">
                  <Key className="w-5 h-5" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={attemptsLeft <= 0 || videoOverlay === 'success'}
                  autoComplete="new-password"
                  data-lpignore="true"
                  className="w-full bg-black/40 border border-white/5 focus:border-pink-500/50 focus:bg-white/5 focus:shadow-[0_0_15px_rgba(236,72,153,0.2)] rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-gray-600 outline-none transition-all duration-300 tracking-[0.3em]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={attemptsLeft <= 0 || !username || !password || videoOverlay !== null}
              className="w-full py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-xs transition-all relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 shadow-lg mt-4"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-rose-600 transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay" />
              <span className="relative z-10 text-white drop-shadow-md">
                {attemptsLeft <= 0 ? 'Bloqueado' : videoOverlay === 'success' ? 'Verificando...' : 'Iniciar Sesión'}
              </span>
            </button>
          </form>

          {/* Reproductor de Video Integrado */}
          <AnimatePresence>
            {videoOverlay && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                animate={{ height: 'auto', opacity: 1, marginTop: 24 }}
                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black/80 flex flex-col shadow-inner"
              >
                {/* Mensaje Separado (Su propio espacio) */}
                <div className="p-4 md:p-5 bg-black flex items-center gap-3 border-b border-white/10 shrink-0">
                  {videoOverlay === 'success' ? (
                    <CheckCircle className="text-green-400 w-6 h-6 shrink-0" />
                  ) : (
                    <AlertTriangle className="text-red-500 w-6 h-6 shrink-0 animate-pulse" />
                  )}
                  <p className={`text-sm md:text-base font-bold tracking-wider leading-tight ${videoOverlay === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                    {reactionMsg}
                  </p>
                </div>

                {/* El Video Grande */}
                <div className="relative w-full">
                  <video
                    ref={videoRef}
                    src={videos[videoOverlay]}
                    autoPlay
                    loop={videoOverlay !== 'success'}
                    playsInline
                    onEnded={handleVideoEnded}
                    className="w-full aspect-video object-cover bg-black"
                  />
                  {/* Efecto de escaner sobre el video */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-full w-full pointer-events-none animate-[scan_3s_ease-in-out_infinite]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </div>
  )
}

export default Login
