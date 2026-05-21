import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { usePlayerStore } from '../stores/playerStore'
import { SongList } from '../components/library/SongList'

export function Recent() {
  const { recentlyPlayed } = usePlayerStore()

  return (
    <div className="h-full overflow-y-auto scrollbar-hide py-12 px-10">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-400/10 flex items-center justify-center border border-cyan-400/20">
              <Clock className="w-7 h-7 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">Recently Played</h1>
              <p className="text-white/40 mt-1 text-sm font-medium">Your playback history</p>
            </div>
          </div>
        </motion.div>

        {recentlyPlayed.length > 0 ? (
          <SongList songs={recentlyPlayed} showAlbum={true} />
        ) : (
          <div className="py-20 text-center text-white/30">
            <p>You haven't played any songs yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
