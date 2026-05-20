import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useLibraryStore } from '../stores/libraryStore'
import { SongList } from '../components/library/SongList'
import { GlassPanel } from '../components/ui/GlassPanel'

export function Favorites() {
  const { favorites } = useLibraryStore()
  const favSongs = favorites()

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 flex-shrink-0"
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.3), rgba(239,68,68,0.15))' }}
        >
          <Heart className="w-5 h-5 text-red-400" fill="currentColor" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg">Favorites</h1>
          <p className="text-white/40 text-xs">{favSongs.length} songs</p>
        </div>
      </motion.div>

      {/* Songs */}
      <GlassPanel className="flex-1 overflow-hidden flex flex-col p-4">
        {favSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-white/25">
            <Heart className="w-12 h-12" />
            <p className="text-sm">No favorites yet</p>
            <p className="text-xs">Click the heart icon on any song to add it here</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <SongList songs={favSongs} />
          </div>
        )}
      </GlassPanel>
    </div>
  )
}
