import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, SkipForward, Volume2, Volume1, VolumeX, Maximize2 } from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { useUIStore } from '../../stores/uiStore'

export function NowPlayingWidget() {
  const { isNowPlayingWidget, toggleNowPlayingWidget } = useUIStore()
  const { 
    currentSong, isPlaying, setIsPlaying, playNext, 
    progress, duration, volume, setVolume, isMuted 
  } = usePlayerStore()

  const percent = duration > 0 ? (progress / duration) * 100 : 0
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const displayVol = isMuted ? 0 : volume

  return (
    <AnimatePresence>
      {isNowPlayingWidget && currentSong && (
        <motion.div
          drag
          dragMomentum={false}
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 320,
            height: 64, // Exact height requested
            zIndex: 99999,
            background: 'rgba(25, 25, 35, 0.65)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            cursor: 'grab'
          }}
          whileHover={{ scale: 1.02 }}
          whileDrag={{ cursor: 'grabbing', scale: 1.05 }}
        >
          {/* Left: Info Block */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0 mr-2">
            <motion.div 
              className="relative flex-shrink-0"
              animate={{ 
                boxShadow: isPlaying ? '0 0 16px rgba(0,212,255,0.3)' : '0 0 0px rgba(0,212,255,0)' 
              }}
              transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
              style={{ width: 44, height: 44, borderRadius: 8 }}
            >
              <img 
                src={currentSong.cover} 
                alt={currentSong.title} 
                className="w-full h-full object-cover"
                style={{ borderRadius: 8 }}
              />
            </motion.div>

            <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
              <p className="text-white font-medium truncate tracking-tight m-0" style={{ fontSize: 13 }}>
                {currentSong.title}
              </p>
              <p className="truncate m-0" style={{ color: '#8a8a93', fontSize: 11 }}>
                {currentSong.artist}
              </p>
              
              {/* Minimal thin progress line */}
              <div style={{ width: '100%', height: 3, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
                <div 
                  style={{ 
                    height: '100%', 
                    width: `${percent}%`, 
                    background: 'linear-gradient(to right, #00ffff, #8b5cf6)',
                    borderRadius: 2,
                    transition: 'width 0.1s linear'
                  }} 
                />
              </div>
            </div>
          </div>

          {/* Right: Controls & Volume */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button 
              onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying) }}
              className="bg-transparent border-none text-white cursor-pointer opacity-80 hover:opacity-100 transition-opacity p-1 flex items-center justify-center"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); playNext() }}
              className="bg-transparent border-none text-white cursor-pointer opacity-80 hover:opacity-100 transition-opacity p-1 flex items-center justify-center"
            >
              <SkipForward className="w-3.5 h-3.5 fill-current" />
            </button>
            
            {/* Mini Volume Wrapper */}
            <div className="flex items-center gap-1 ml-1">
              <VolumeIcon className="w-3 h-3" style={{ color: '#8a8a93' }} />
              <input 
                type="range" 
                className="mini-volume-slider"
                min="0" 
                max="1" 
                step="0.05" 
                value={displayVol}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                style={{
                  WebkitAppearance: 'none',
                  appearance: 'none',
                  width: 50,
                  height: 3,
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 2,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              />
            </div>
            
            {/* Expand / Close Button */}
            <button 
              onClick={(e) => { e.stopPropagation(); toggleNowPlayingWidget() }}
              className="ml-1 bg-transparent border-none text-white/50 cursor-pointer hover:text-white transition-colors p-1 flex items-center justify-center"
              title="Expand Player"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  )
}
