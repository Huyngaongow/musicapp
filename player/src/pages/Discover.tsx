import { useState } from 'react'
import { motion } from 'framer-motion'
import { Compass, Sparkles } from 'lucide-react'
import { useLibraryStore } from '../stores/libraryStore'
import { usePlayerStore } from '../stores/playerStore'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SongList } from '../components/library/SongList'

const genres = ['All', 'R&B', 'Indie Pop', 'J-Pop', 'Electronic', 'Ambient', 'Jazz', '华语流行']

export function Discover() {
  const { songs } = useLibraryStore()
  const { setCurrentSong, setQueue, setIsPlaying } = usePlayerStore()

  const [activeGenre, setActiveGenre] = useState('All')

  const recommended = songs.filter(s => activeGenre === 'All' || s.genre === activeGenre).slice(0, 4)

  return (
    <div className="flex flex-col gap-5 p-4 h-full overflow-y-auto">
      {/* Featured Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-2xl overflow-hidden h-44 flex-shrink-0"
      >
        <img
          src="https://picsum.photos/seed/banner/1200/400"
          alt="Featured"
          className="w-full h-full object-cover pointer-events-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(to right, rgba(6,11,24,0.9) 0%, rgba(6,11,24,0.3) 60%, transparent 100%)' }}
        />
        <div className="absolute inset-0 flex flex-col justify-center px-8 pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-cyan-400 text-xs font-medium uppercase tracking-wider">Featured</span>
          </div>
          <h2 className="text-white font-bold text-2xl mb-1">New Releases</h2>
          <p className="text-white/60 text-sm">Fresh tracks added this week</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              const tracks = activeGenre === 'All' ? songs : recommended;
              if (tracks.length > 0) {
                setQueue(tracks)
                setCurrentSong(tracks[0])
                setIsPlaying(true)
              }
            }}
            className="mt-4 self-start flex items-center gap-2 px-5 py-2 rounded-full text-white text-sm font-medium pointer-events-auto"
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
              boxShadow: '0 0 20px rgba(0,212,255,0.4)',
            }}
          >
            Play All
          </motion.button>
        </div>
      </motion.div>

      {/* Genre pills */}
      <div className="flex gap-2 flex-wrap flex-shrink-0">
        {genres.map((genre, i) => {
          const isActive = activeGenre === genre
          return (
            <motion.button
              key={genre}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.05 }}
              onClick={() => setActiveGenre(genre)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                isActive
                  ? 'text-white'
                  : 'text-white/50 hover:text-white/80'
              }`}
              style={isActive ? {
                background: 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(0,102,255,0.3))',
                border: '1px solid rgba(0,212,255,0.4)',
              } : {
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {genre}
            </motion.button>
          )
        })}
      </div>

      {/* Recommended */}
      <GlassPanel className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-sm">Recommended for You {activeGenre !== 'All' ? `(${activeGenre})` : ''}</h3>
        </div>
        <SongList songs={recommended} />
      </GlassPanel>
    </div>
  )
}
