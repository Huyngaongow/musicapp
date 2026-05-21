import { motion, AnimatePresence } from 'framer-motion'
import { Maximize2, Play, Pause, SkipForward, SkipBack, X } from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { PlayButton, IconButton } from '../ui/Button'
import { Visualizer } from './Visualizer'

export function MiniPlayer({ onClose }: { onClose: () => void }) {
  const { currentSong, isPlaying, setIsPlaying, playNext, playPrev } = usePlayerStore()

  if (!currentSong) return null

  return (
    <AnimatePresence>
      <motion.div
        drag
        dragMomentum={false}
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 50 }}
        className="fixed z-[100] bottom-24 right-8 w-80 rounded-2xl overflow-hidden glass-elevated shadow-2xl"
        style={{
          background: 'rgba(6,11,24,0.95)',
          backdropFilter: 'blur(32px)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.8), inset 0 1px 1px rgba(255,255,255,0.1)',
        }}
      >
        {/* Close/Expand controls */}
        <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-full bg-black/40 flex items-center justify-center text-white/50 hover:text-white hover:bg-black/80 transition-colors"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-full bg-black/40 flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-black/80 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Album Art & Visualizer Background */}
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={currentSong.cover}
            alt=""
            className="w-full h-full object-cover opacity-60"
            style={{ filter: 'blur(8px) saturate(1.5)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060b18] via-transparent to-black/30" />
          
          {/* Main Cover */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <img
              src={currentSong.cover}
              alt=""
              className="w-32 h-32 rounded-xl shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
            />
          </div>
        </div>

        {/* Info & Controls */}
        <div className="px-5 pb-5 pt-2">
          <div className="text-center mb-4 cursor-move">
            <h3 className="text-white font-bold text-sm truncate">{currentSong.title}</h3>
            <p className="text-white/50 text-xs truncate mt-0.5">{currentSong.artist}</p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <IconButton onClick={playPrev} size="sm">
              <SkipBack className="w-4 h-4" />
            </IconButton>

            <PlayButton
              isPlaying={isPlaying}
              onClick={() => setIsPlaying(!isPlaying)}
              size="md"
            />

            <IconButton onClick={playNext} size="sm">
              <SkipForward className="w-4 h-4" />
            </IconButton>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
