import { useState, useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Music, User, Heart, ArrowRight, Book, Clock } from 'lucide-react'
import perfilVideo from '../assets/miperfil.mp4'
import myProfileVideo from '../assets/my.mp4'
import musicVideo from '../assets/music.mp4'
import recuerdosVideo from '../assets/recuerdos.mp4'

// Custom hook para el reloj en tiempo real
const useTime = () => {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return time
}

const TiltCard = ({ children, className, to, bgContent }) => {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 40 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 40 })

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"])

  const handleMouseMove = (e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  const Content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className={`relative w-full h-full rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl group transition-colors duration-500 hover:bg-white/10 overflow-hidden ${className}`}
    >
      {bgContent && (
        <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
          {bgContent}
        </div>
      )}

      <div style={{ transform: "translateZ(30px)" }} className="w-full h-full relative z-10 pointer-events-none">
        <div className="w-full h-full pointer-events-auto">
          {children}
        </div>
      </div>
      
      {/* Resplandor interno de hover */}
      <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none bg-gradient-to-br from-white/5 to-transparent z-20" />
    </motion.div>
  )

  if (to) {
    return (
      <Link to={to} className="block w-full h-full perspective-1000">
        {Content}
      </Link>
    )
  }

  return (
    <div className="w-full h-full perspective-1000">
      {Content}
    </div>
  )
}

const Home = () => {
  const time = useTime()
  const [greeting, setGreeting] = useState('Bienvenida')
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('dream_profile_v3')
      if (saved) return JSON.parse(saved)
      const oldSaved = localStorage.getItem('dream_profile_v2')
      if (oldSaved) return JSON.parse(oldSaved)
      const veryOldSaved = localStorage.getItem('dream_profile')
      return veryOldSaved ? JSON.parse(veryOldSaved) : null
    } catch (e) {
      return null
    }
  })

  // Formato de hora, día, mes y año
  const timeString = time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const dateString = time.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  useEffect(() => {
    const hour = time.getHours()
    if (hour < 12) setGreeting('Buenos días')
    else if (hour < 19) setGreeting('Buenas tardes')
    else setGreeting('Buenas noches')
  }, [time])

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem('dream_profile_v3')
        if (saved) setProfile(JSON.parse(saved))
      } catch (e) {}
    }
    window.addEventListener('profileUpdated', handleUpdate)
    return () => window.removeEventListener('profileUpdated', handleUpdate)
  }, [])

  // Header staggered animation
  const headerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#020202] text-white font-sans selection:bg-purple-500/30 pt-16">
      
      {/* Fondo Atmosférico Estilo Index */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none fixed">
        <motion.div
          animate={{ x: ["0%", "10%", "0%"], y: ["0%", "15%", "0%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute -top-1/4 -right-1/4 w-[60vw] h-[60vw] rounded-full bg-blue-600/10 blur-[130px] mix-blend-screen"
        />
        <motion.div
          animate={{ x: ["0%", "-10%", "0%"], y: ["0%", "-15%", "0%"] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute top-1/3 -left-1/4 w-[70vw] h-[70vw] rounded-full bg-purple-700/10 blur-[150px] mix-blend-screen"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 flex flex-col justify-center gap-y-12">
        
        {/* Encabezado Dinámico */}
        <motion.div 
          variants={headerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center md:items-start text-center md:text-left gap-4 mb-6 w-full"
        >
          <motion.div variants={itemVariants} className="flex flex-col md:flex-row items-center md:items-end gap-12 md:gap-32 lg:gap-48 w-full">
            <div className="shrink-0">
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-tight">
                <span className="text-gray-400 font-medium">{greeting},</span><br />
                <span className="bg-gradient-to-r from-white via-purple-200 to-pink-300 bg-clip-text text-transparent drop-shadow-sm">
                  {profile?.name || 'Dream'}.
                </span>
              </h1>
            </div>
            
            <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-[2rem] border border-white/20 bg-white/5 backdrop-blur-md shadow-[0_15px_40px_rgba(236,72,153,0.3)] overflow-hidden shrink-0 p-2 relative group flex items-center justify-center md:-mt-4">
              {profile?.avatar ? (
                <img src={profile.avatar} alt="Perfil" className="w-full h-full object-cover rounded-[1.5rem] transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <User size={64} className="text-white/20 group-hover:scale-110 transition-transform duration-500" />
              )}
              <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-pink-500/20 to-purple-500/20 pointer-events-none mix-blend-overlay" />
            </div>
          </motion.div>

          <motion.p variants={itemVariants} className="text-lg text-gray-400 max-w-xl font-light mt-2">
            Explora tus galerías ocultas, vuelve a escuchar tus temas favoritos y redescubre tu propia esencia.
          </motion.p>
        </motion.div>

        {/* Sección Exclusiva del Reloj (Su propio cuadro grande) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="w-full mt-4 mb-6"
        >
          <TiltCard className="p-8 md:p-12 flex flex-col justify-center items-center overflow-hidden relative text-center min-h-[40vh]">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center justify-center w-full">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-white/10 to-white/5 border border-white/20 flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(255,255,255,0.1)] backdrop-blur-md">
                <Clock className="w-8 h-8 md:w-10 md:h-10 text-white opacity-80" />
              </div>
              
              {/* Reloj Digital Segmentado */}
              <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-8 font-black tracking-tighter tabular-nums drop-shadow-2xl leading-none">
                
                {/* Horas */}
                <div className="flex flex-col items-center bg-[#05000a]/80 border border-purple-500/30 rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md shadow-[0_0_30px_rgba(139,92,246,0.15)]">
                  <span className="text-6xl sm:text-7xl md:text-[8rem] lg:text-[10rem] text-transparent bg-clip-text bg-gradient-to-b from-purple-200 to-purple-600 drop-shadow-[0_0_15px_rgba(139,92,246,0.4)]">
                    {time.getHours().toString().padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm md:text-base text-purple-400 uppercase tracking-widest mt-2 md:mt-4 font-medium">Horas</span>
                </div>

                <span className="text-5xl sm:text-6xl md:text-[6rem] text-purple-400/50 animate-pulse pb-8 sm:pb-12 md:pb-16">:</span>

                {/* Minutos */}
                <div className="flex flex-col items-center bg-[#05000a]/80 border border-fuchsia-500/30 rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md shadow-[0_0_30px_rgba(217,70,239,0.15)]">
                  <span className="text-6xl sm:text-7xl md:text-[8rem] lg:text-[10rem] text-transparent bg-clip-text bg-gradient-to-b from-purple-300 to-fuchsia-500 drop-shadow-[0_0_15px_rgba(217,70,239,0.4)]">
                    {time.getMinutes().toString().padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm md:text-base text-fuchsia-400 uppercase tracking-widest mt-2 md:mt-4 font-medium">Minutos</span>
                </div>

                <span className="text-5xl sm:text-6xl md:text-[6rem] text-pink-400/50 animate-pulse pb-8 sm:pb-12 md:pb-16">:</span>

                {/* Segundos */}
                <div className="flex flex-col items-center bg-[#05000a]/80 border border-pink-500/30 rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md shadow-[0_0_30px_rgba(236,72,153,0.2)]">
                  <span className="text-6xl sm:text-7xl md:text-[8rem] lg:text-[10rem] text-transparent bg-clip-text bg-gradient-to-b from-fuchsia-300 to-pink-600 drop-shadow-[0_0_20px_rgba(236,72,153,0.6)]">
                    {time.getSeconds().toString().padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm md:text-base text-pink-400 uppercase tracking-widest mt-2 md:mt-4 font-medium">Segundos</span>
                </div>

              </div>
              
              <div className="mt-10 flex flex-col items-center gap-2">
                <p className="text-xl md:text-3xl text-gray-300 font-medium capitalize tracking-wide drop-shadow-md">
                  {dateString}
                </p>
              </div>
            </div>
          </TiltCard>
        </motion.div>

        {/* Bento Grid Ordenado (2x2) */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-fr w-full"
        >
          {/* Tarjeta Recuerdos */}
          <div className="h-72 sm:h-80 w-full">
            <TiltCard 
              to="/memories" 
              className=""
              bgContent={
                <>
                  <video 
                    src={recuerdosVideo} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="block w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 mix-blend-screen" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-[#020202]/50 to-transparent" />
                  <div className="absolute inset-0 bg-pink-900/30 group-hover:bg-rose-600/20 transition-colors duration-500 mix-blend-multiply" />
                </>
              }
            >
              <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-[0_0_20px_rgba(225,29,72,0.4)] group-hover:scale-110 transition-transform duration-500">
                    <Heart className="w-8 h-8 text-white fill-white/20" />
                  </div>
                  <div className="w-12 h-12 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-xl group-hover:bg-white/20 transition-colors">
                    <ArrowRight className="w-5 h-5 text-gray-200 group-hover:text-white group-hover:-rotate-45 transition-all" />
                  </div>
                </div>
                
                <div className="mt-8 drop-shadow-lg">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Galería de Recuerdos</h2>
                  <p className="text-gray-200 font-medium text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Revive los momentos que quedan grabados en el tiempo.</p>
                </div>
              </div>
            </TiltCard>
          </div>

          {/* Tarjeta Diario Secreto */}
          <div className="h-72 sm:h-80 w-full">
            <TiltCard 
              to="/diary"
              className=""
              bgContent={
                <>
                  <video 
                    src={perfilVideo} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="block w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 mix-blend-screen" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-[#020202]/50 to-transparent" />
                  <div className="absolute inset-0 bg-amber-900/30 group-hover:bg-orange-600/20 transition-colors duration-500 mix-blend-multiply" />
                </>
              }
            >
              <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.4)] group-hover:scale-110 transition-transform duration-500">
                    <Book className="w-8 h-8 text-white" />
                  </div>
                  <div className="w-12 h-12 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-xl group-hover:bg-white/20 transition-colors">
                    <ArrowRight className="w-5 h-5 text-gray-200 group-hover:text-white group-hover:-rotate-45 transition-all" />
                  </div>
                </div>

                <div className="relative z-10 mt-8 drop-shadow-lg">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Diario Secreto</h2>
                  <p className="text-gray-200 font-medium text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Tus pensamientos, ideas y metas por cumplir.</p>
                </div>
              </div>
            </TiltCard>
          </div>

          {/* Tarjeta Música */}
          <div className="h-72 sm:h-80 w-full">
            <TiltCard 
              to="/music" 
              className=""
              bgContent={
                <>
                  <video 
                    src={musicVideo} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="block w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700 mix-blend-screen" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-[#020202]/50 to-transparent" />
                  <div className="absolute inset-0 bg-purple-900/30 group-hover:bg-purple-600/20 transition-colors duration-500 mix-blend-multiply" />
                </>
              }
            >
              <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/80 to-indigo-600/80 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)] group-hover:scale-110 transition-transform duration-500 backdrop-blur-md border border-white/10">
                    <Music className="w-8 h-8 text-white" />
                  </div>
                  <div className="w-12 h-12 rounded-full bg-black/40 border border-white/20 flex items-center justify-center backdrop-blur-xl group-hover:bg-white/20 transition-colors">
                    <ArrowRight className="w-5 h-5 text-gray-200 group-hover:text-white group-hover:-rotate-45 transition-all" />
                  </div>
                </div>

                <div className="mt-8 drop-shadow-lg">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Tu Música</h2>
                  <p className="text-gray-200 font-medium text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Las canciones que hacen latir tu corazón.</p>
                </div>
              </div>
            </TiltCard>
          </div>

          {/* Tarjeta Perfil */}
          <div className="h-72 sm:h-80 w-full">
            <TiltCard 
              to="/profile" 
              className=""
              bgContent={
                <>
                  <video 
                    src={myProfileVideo} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="block w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#020202] via-[#020202]/60 to-transparent" />
                  <div className="absolute inset-0 bg-blue-900/40 group-hover:bg-cyan-600/30 transition-colors duration-500" />
                </>
              }
            >
              <div className="relative z-10 p-8 sm:p-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)] group-hover:scale-110 transition-transform duration-500 overflow-hidden border border-white/10">
                    {profile?.avatar ? (
                      <img src={profile.avatar} alt="Perfil" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md group-hover:bg-white/10 transition-colors">
                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-white group-hover:-rotate-45 transition-all" />
                  </div>
                </div>

                <div className="mt-8">
                  <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2 truncate drop-shadow-md">
                    {profile?.name ? `Perfil de ${profile.name}` : 'Tu Perfil'}
                  </h2>
                  <p className="text-gray-300 font-medium text-lg line-clamp-1 drop-shadow-sm">
                    {profile?.quote || 'Descubre más sobre la esencia de Dream.'}
                  </p>
                </div>
              </div>
            </TiltCard>
          </div>

        </motion.div>

        {/* Cita Inferior */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="w-full text-center mt-6 pb-10"
        >
          <p className="text-gray-600 font-medium tracking-widest uppercase text-xs">
            “Las estrellas no sueñan, <span className="text-gray-400">tú les das sentido</span>”
          </p>
        </motion.div>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </div>
  )
}

export default Home