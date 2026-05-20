import { motion, AnimatePresence } from 'framer-motion'
import { X, Play, Pause } from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { useUIStore } from '../../stores/uiStore'
import { formatTime } from '../../utils/formatTime'

export function QueuePanel() {
  const { queue, currentSong, isPlaying, playFromQueue } = usePlayerStore()
  const { isQueueOpen, toggleQueue } = useUIStore()

  return (
    <AnimatePresence>
      {isQueueOpen && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute right-0 top-0 bottom-0 w-72 flex flex-col z-10"
          style={{
            background: 'rgba(6,11,24,0.85)',
            backdropFilter: 'blur(24px)',
            borderLeft: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between p-4 flex-shrink-0">
            <h3 className="text-white font-medium text-sm">Queue</h3>
            <button
              onClick={toggleQueue}
              className="text-white/40 hover:text-white/80 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-2 space-y-1">
            {queue.map((song, index) => {
              const isActive = song.id === currentSong?.id
              return (
                <motion.button
                  key={`${song.id}-${index}`}
                  whileHover={{ x: 3 }}
                  onClick={() => playFromQueue(index)}
                  className={`
                    w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all
                    ${isActive
                      ? 'bg-cyan-400/10 text-white'
                      : 'text-white/60 hover:bg-white/5 hover:text-white/80'
                    }
                  `}
                >
                  <div className="relative w-9 h-9 flex-shrink-0">
                    <img
                      src={song.cover}
                      alt=""
                      className="w-full h-full rounded-lg object-cover"
                    />
                    {isActive && (
                      <div className="absolute inset-0 rounded-lg bg-black/40 flex items-center justify-center">
                        {isPlaying
                          ? <Pause className="w-3 h-3 text-cyan-400" />
                          : <Play className="w-3 h-3 text-cyan-400" />
                        }
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-medium truncate ${isActive ? 'text-cyan-400' : ''}`}>
                      {song.title}
                    </p>
                    <p className="text-white/40 text-xs truncate">{song.artist}</p>
                  </div>
                  <span className="text-white/30 text-xs flex-shrink-0">
                    {formatTime(song.duration)}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
