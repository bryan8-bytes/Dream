import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import ProfileCard from '../components/ProfileCard'

const Profile = () => {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('dream_profile_v3')
    if (saved) {
      return JSON.parse(saved)
    }
    
    // Migración del perfil viejo si existe
    const oldSaved = localStorage.getItem('dream_profile_v2')
    const oldProfile = oldSaved ? JSON.parse(oldSaved) : {}

    return {
      name: oldProfile.name || 'Dream',
      mood: oldProfile.mood || 'Soñadora 🌙',
      bio: oldProfile.bio || 'Una chica que convierte los momentos en estrellas. Apasionada por la música, los atardeceres y las risas sinceras.',
      avatar: oldProfile.avatar || '',
      quote: oldProfile.quote || 'Las estrellas no sueñan, tú les das sentido.',
      zodiacSign: oldProfile.zodiacSign || '✨ Universo',
      sections: [
        {
          id: 'sec-1',
          title: 'Top Canciones',
          type: 'list', // 'list', 'text', 'tags'
          items: oldProfile.topSongs || ['Canción 1', 'Canción 2', 'Canción 3'],
          icon: 'Music'
        },
        {
          id: 'sec-2',
          title: 'Mis Etiquetas',
          type: 'tags',
          items: oldProfile.tags || ['Soñadora', 'Única'],
          icon: 'Sparkles'
        }
      ]
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('dream_profile_v3', JSON.stringify(profile))
      window.dispatchEvent(new Event('profileUpdated'))
    } catch (e) {
      console.error('Error saving profile, might be too large.', e)
    }
  }, [profile])

  const handleUpdateProfile = (newProfileData) => {
    setProfile(newProfileData)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-24 px-4 w-full flex justify-center bg-[#020202]"
    >
      <div className="w-full max-w-5xl">
        <ProfileCard 
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
        />
      </div>
    </motion.div>
  )
}

export default Profile