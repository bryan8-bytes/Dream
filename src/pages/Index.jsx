import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { PlayCircle } from 'lucide-react'
import logoImg from '../assets/logo.png'

const Index = () => {
  const navigate = useNavigate()
  const containerRef = useRef(null)

  // Background spotlight position
  const mouseXPixel = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0)
  const mouseYPixel = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0)
  
  const smoothXPixel = useSpring(mouseXPixel, { damping: 40, stiffness: 200 })
  const smoothYPixel = useSpring(mouseYPixel, { damping: 40, stiffness: 200 })

  const handleMouseMovePixels = (e) => {
    mouseXPixel.set(e.clientX)
    mouseYPixel.set(e.clientY)
  }

  // Stagger and continuous floating text animation (no blur to prevent lag)
  const titleText = "Dream"
  const titleVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const letterVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1, 
      transition: { 
        type: "spring", 
        damping: 12, 
        stiffness: 100 
      } 
    }
  }

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMovePixels}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="w-full h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#020202] selection:bg-pink-500/30 font-sans"
    >
      {/* Fondo Animado de Colores: Morado, Rosado y Negro (Optimizado) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Orbe Morado */}
        <motion.div
          animate={{
            x: ["-10%", "20%", "-10%"],
            y: ["-10%", "30%", "-10%"],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute -top-1/4 -left-1/4 w-[70vw] h-[70vw] rounded-full bg-purple-700/30 blur-[120px] mix-blend-screen"
        />
        
        {/* Orbe Rosado */}
        <motion.div
          animate={{
            x: ["20%", "-20%", "20%"],
            y: ["10%", "-20%", "10%"],
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute top-1/4 right-0 w-[60vw] h-[60vw] rounded-full bg-pink-600/20 blur-[130px] mix-blend-screen"
        />

        {/* Orbe Morado Oscuro */}
        <motion.div
          animate={{
            x: ["0%", "30%", "0%"],
            y: ["0%", "40%", "0%"],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute -bottom-1/4 left-1/4 w-[80vw] h-[80vw] rounded-full bg-purple-900/40 blur-[150px] mix-blend-screen"
        />
      </div>

      {/* Luz que sigue el ratón (Optimizada sin CSS filters complejos) */}
      <motion.div 
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: useTransform(
            [smoothXPixel, smoothYPixel],
            ([x, y]) => `radial-gradient(circle 600px at ${x}px ${y}px, rgba(255,255,255,0.03), transparent 60%)`
          )
        }}
      />

      {/* Contenedor centralizado */}
      <div className="relative z-10 w-full px-6 flex flex-col items-center justify-center gap-y-10 sm:gap-y-12 h-full">
        
        {/* Logo */}
        <motion.img 
          src={logoImg} 
          alt="Dream"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            y: [0, -15, 0], 
            scale: [1, 1.05, 1],
            opacity: 1 
          }}
          transition={{ 
            y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
            scale: { duration: 5, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 1.2 },
          }}
          className="w-32 h-32 sm:w-48 sm:h-48 object-contain drop-shadow-[0_0_30px_rgba(236,72,153,0.5)] cursor-pointer mt-12"
          onError={(e) => {
            e.target.onerror = null
            e.target.style.display = 'none'
            const el = document.createElement('div')
            el.className = 'w-32 h-32 sm:w-48 sm:h-48 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl transform rotate-45'
            e.target.parentElement.appendChild(el)
          }}
        />

        {/* Textos Principales */}
        <div className="text-center flex flex-col items-center gap-y-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-pink-300/80 font-medium tracking-[0.4em] uppercase text-sm sm:text-base"
          >
            Bienvenido a tu espacio
          </motion.div>

          <motion.h1 
            variants={titleVariants}
            initial="hidden"
            animate="visible"
            className="text-7xl sm:text-[9rem] md:text-[11rem] lg:text-[13rem] font-black tracking-tighter leading-tight flex justify-center py-4"
          >
            {titleText.split('').map((char, index) => (
              <motion.span 
                key={index} 
                variants={letterVariants}
                className="inline-block relative px-2 pb-4"
              >
                {/* Animación continua flotante suave (sin afectar el rendimiento) */}
                <motion.span
                  animate={{ y: [0, -8, 0] }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: index * 0.2 
                  }}
                  style={{ willChange: "transform" }}
                  className="inline-block bg-gradient-to-br from-white via-pink-100 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(236,72,153,0.3)] pb-4 pr-4"
                >
                  {char}
                </motion.span>
              </motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="text-lg md:text-2xl text-gray-300 font-light max-w-2xl px-4"
          >
            Donde los <span className="text-pink-400 font-semibold drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]">momentos</span> se convierten en <span className="text-purple-400 font-semibold drop-shadow-[0_0_10px_rgba(139,92,246,0.5)]">historias</span> inolvidables.
          </motion.p>
        </div>

        {/* Botón Flotante Único */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="flex justify-center mt-4 w-full"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/home')}
            className="group relative flex items-center justify-center gap-3 w-72 sm:w-auto px-16 py-6 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-full text-white font-bold text-xl overflow-hidden shadow-[0_0_30px_rgba(236,72,153,0.4)] hover:shadow-[0_0_50px_rgba(236,72,153,0.6)] transition-all duration-500 bg-[length:200%_auto] hover:bg-[position:right_center]"
          >
            <PlayCircle className="w-7 h-7 relative z-10" />
            <span className="relative z-10 tracking-wide">Comenzar Aventura</span>
          </motion.button>
        </motion.div>

      </div>
    </motion.div>
  )
}

export default Index