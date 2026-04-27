import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useMusic } from '../context/MusicContext'
import MusicPlayer from '../components/MusicPlayer'
import Playlist from '../components/Playlist'
import { Disc } from 'lucide-react'

// Visualizador de audio fluido y sin lag (Aceleración por GPU con transform: scaleY)
const AudioVisualizer = ({ isPlaying }) => {
  return (
    <div className="w-full h-full flex items-center justify-center gap-1 sm:gap-1.5 px-4 overflow-hidden">
      <style>{`
        @keyframes soundWave {
          0% { transform: scaleY(0.15); opacity: 0.4; filter: brightness(0.8); }
          100% { transform: scaleY(1); opacity: 1; filter: brightness(1.2); }
        }
      `}</style>
      {Array.from({ length: 36 }).map((_, i) => {
        // Valores pseudo-aleatorios deterministas para que siempre se vea igual de bien
        const duration = 0.35 + ((i * 7) % 6) * 0.08; 
        const delay = ((i * 11) % 15) * 0.05;
        // La altura base varía creando picos en el centro y valles
        const distanceToCenter = Math.abs(18 - i);
        const baseHeight = 90 - (distanceToCenter * 2) - ((i * 13) % 20); 
        
        return (
          <div
            key={i}
            className="w-1.5 sm:w-2 rounded-full bg-gradient-to-t from-pink-500 via-purple-400 to-indigo-400 origin-center"
            style={{
              height: `${Math.max(20, baseHeight)}%`,
              animation: isPlaying ? `soundWave ${duration}s ease-in-out ${delay}s infinite alternate` : 'none',
              transform: isPlaying ? 'scaleY(0.15)' : 'scaleY(0.05)',
              transition: 'transform 0.5s ease-out',
              boxShadow: isPlaying ? '0 0 15px rgba(236,72,153,0.5)' : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

const Music = () => {
  const { 
    songs, 
    currentSong, 
    isPlaying, 
    addSong, 
    deleteSong, 
    selectSong, 
    togglePlay,
    reorderSongs
  } = useMusic();

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#020202] text-white font-sans pt-24 pb-12">
      
      {/* Fondo Atmosférico y Dinámico */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none fixed">
        <motion.div
          animate={{ x: ["-10%", "10%", "-10%"], y: ["-10%", "20%", "-10%"] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute -top-1/4 -left-1/4 w-[60vw] h-[60vw] rounded-full bg-purple-600/10 blur-[130px] mix-blend-screen"
        />
        <motion.div
          animate={{ x: ["10%", "-20%", "10%"], y: ["10%", "-10%", "10%"] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute top-1/4 -right-1/4 w-[70vw] h-[70vw] rounded-full bg-pink-700/10 blur-[150px] mix-blend-screen"
        />
        <motion.div
          animate={{ x: ["0%", "20%", "0%"], y: ["0%", "30%", "0%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          style={{ willChange: "transform" }}
          className="absolute -bottom-1/4 left-1/4 w-[50vw] h-[50vw] rounded-full bg-blue-900/20 blur-[150px] mix-blend-screen"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-7xl mx-auto px-6 h-full flex flex-col"
      >
        {/* Título de la Página */}
        <div className="flex flex-col items-center mb-12">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 mb-2"
          >
            <Disc className="w-8 h-8 text-pink-400" />
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-gradient-to-r from-purple-300 via-pink-300 to-white bg-clip-text text-transparent drop-shadow-lg">
              Espacio Sonoro
            </h1>
          </motion.div>
          <p className="text-gray-400 font-medium text-lg">Siente el ritmo de tus recuerdos</p>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 xl:gap-12 flex-1">
          {/* Panel Izquierdo: Reproductor */}
          <div className="flex flex-col h-full">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] flex-1 flex flex-col justify-center relative overflow-hidden"
            >
              {/* Brillo interno superior */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              
              <div className="flex items-center gap-3 mb-8">
                <div className="w-3 h-3 rounded-full bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.8)] animate-pulse" />
                <h2 className="text-xl font-bold text-white tracking-wide uppercase text-sm">
                  Ahora suena
                </h2>
              </div>
              
              <MusicPlayer 
                currentSong={currentSong}
                isPlaying={isPlaying}
                onPlayPause={() => togglePlay()}
              />
            </motion.div>
          </div>

          {/* Panel Derecho: Playlist */}
          <div className="flex flex-col h-[700px] lg:h-auto">
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="h-full"
            >
              <Playlist 
                songs={songs}
                currentSong={currentSong}
                onSelect={selectSong}
                onDelete={deleteSong}
                onAdd={addSong}
                onReorder={reorderSongs}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Music