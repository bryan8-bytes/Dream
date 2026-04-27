import { NavLink, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Music, User, Heart, LogOut } from 'lucide-react'
import { useState, useEffect } from 'react'
import logoImg from '../assets/logo.png'

const loadProfile = () => {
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
}

const Navbar = () => {
  const [profile, setProfile] = useState(loadProfile)

  useEffect(() => {
    const handleUpdate = () => setProfile(loadProfile())
    window.addEventListener('profileUpdated', handleUpdate)
    return () => window.removeEventListener('profileUpdated', handleUpdate)
  }, [])
  const links = [
    { to: '/home', icon: Home, label: 'Inicio' },
    { to: '/music', icon: Music, label: 'Música' },
    { to: '/profile', icon: User, label: 'Perfil' },
    { to: '/memories', icon: Heart, label: 'Recuerdos' },
  ]

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 bg-[#020202]/95 backdrop-blur-2xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Logo" className="w-9 h-9 object-contain drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]" />
            <span className="font-bold text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-pink-100 to-purple-300">
              Dream
            </span>
          </div>
          
          <div className="flex gap-1 sm:gap-2">
            {links.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'text-white bg-purple-500/20 shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <div className="flex items-center gap-2">
                  <Icon size={18} />
                  <span className="hidden sm:inline">{label}</span>
                </div>
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link to="/profile" className="flex items-center gap-3 hover:bg-white/5 p-1.5 pr-4 rounded-full transition-colors border border-transparent hover:border-white/10 group">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center overflow-hidden shadow-inner group-hover:shadow-[0_0_10px_rgba(236,72,153,0.5)] transition-all">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt="Perfil" className="w-full h-full object-cover" />
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
              <span className="hidden md:block text-sm font-medium text-gray-200 group-hover:text-white truncate max-w-[100px]">
                {profile?.name || 'Dream'}
              </span>
            </Link>
            
            <button
              onClick={() => {
                localStorage.removeItem('dream_authenticated')
                window.location.href = '/'
              }}
              className="p-2 rounded-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20 ml-2"
              title="Cerrar Sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

export default Navbar