import { motion, AnimatePresence } from 'framer-motion'
import { usePlayerStore } from '../../stores/playerStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { useColorExtract } from '../../hooks/useColorExtract'
import { Heart, Radio, Calendar } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MarqueeText } from '../ui/MarqueeText'
export function AlbumArt() {
  const { currentSong, isPlaying } = usePlayerStore()
  const { toggleFavorite } = useLibraryStore()
  const { colors } = useColorExtract(currentSong?.cover)

  if (!currentSong) return null

  const glowColor = colors[0] || 'rgba(0,212,255,0.4)'
  const glowColor2 = colors[1] || 'rgba(79,127,255,0.3)'
  const [imgLoaded, setImgLoaded] = useState(false)

  useEffect(() => {
    setImgLoaded(false)
  }, [currentSong.id])

  return (
    <div className="flex flex-col items-center gap-6 w-full min-w-0">
      {/* Album Art Container */}
      <div className="relative group">

        {/* Layered ambient glow behind album */}
        <motion.div
          className="absolute rounded-3xl pointer-events-none"
          style={{
            inset: '-20px',
            background: `radial-gradient(ellipse at center, ${glowColor.replace(/,\s*[\d.]+\)/, ', 0.45)')} 0%, transparent 70%)`,
            filter: 'blur(24px)',
          }}
          animate={{ opacity: isPlaying ? [0.6, 1, 0.6] : 0.4 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute rounded-3xl pointer-events-none"
          style={{
            inset: '-40px',
            background: `radial-gradient(ellipse at center, ${glowColor2.replace(/,\s*[\d.]+\)/, ', 0.2)')} 0%, transparent 65%)`,
            filter: 'blur(48px)',
          }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />

        {/* Album art */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSong.id}
            initial={{ opacity: 0, scale: 0.82, rotateY: 20 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: 0,
              y: isPlaying ? [0, -7, 0] : 0,
            }}
            exit={{ opacity: 0, scale: 0.82, rotateY: -20 }}
            transition={{
              opacity: { duration: 0.45 },
              scale: { duration: 0.45, type: 'spring', stiffness: 200 },
              rotateY: { duration: 0.45 },
              y: isPlaying ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : {},
            }}
            className="relative rounded-2xl overflow-hidden"
            style={{
              width: 280,
              height: 280,
              boxShadow: `0 32px 72px rgba(0,0,0,0.7), 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)`,
            }}
          >
            {!imgLoaded && (
              <motion.div
                className="absolute inset-0 bg-white/5"
                animate={{ opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
            <img
              src={currentSong.cover}
              alt={currentSong.album}
              className="w-full h-full object-cover transition-opacity duration-500"
              style={{ opacity: imgLoaded ? 1 : 0 }}
              crossOrigin="anonymous"
              onLoad={() => setImgLoaded(true)}
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48bGluZSB4MT0iMiIgeTE9IjEyIiB4Mj0iMjIiIHkyPSIxMiIvPjxlbGxpcHNlIGN4PSIxMiIgY3k9IjEyIiByeD0iNCIgcnk9IjEwIi8+PC9zdmc+'
                setImgLoaded(true)
              }}
            />

            {/* Glass reflection overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 30%, transparent 55%)',
              }}
            />

            {/* Playing pulse ring */}
            {isPlaying && (
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{ border: '2px solid rgba(0,212,255,0.3)' }}
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            {/* Favorite overlay button */}
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.88 }}
              onClick={() => toggleFavorite(currentSong.id)}
              className="absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200"
              style={{
                background: useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite
                  ? 'rgba(239,68,68,0.25)'
                  : 'rgba(0,0,0,0.35)',
                border: useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite
                  ? '1px solid rgba(239,68,68,0.5)'
                  : '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <Heart
                className="w-4 h-4"
                fill={useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite ? '#ef4444' : 'none'}
                stroke={useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite ? '#ef4444' : 'rgba(255,255,255,0.6)'}
              />
            </motion.button>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Song Info */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSong.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: [0.0, 0.0, 0.2, 1] }}
          className="w-full text-center px-2 min-w-0 overflow-hidden"
        >
          {/* Title */}
          <h2
            className="font-bold leading-tight mb-1 main-song-title w-full overflow-hidden"
            style={{
              fontSize: '1.4rem',
              letterSpacing: '-0.02em',
              color: 'rgba(255,255,255,0.95)',
              textShadow: '0 2px 16px rgba(0,0,0,0.5)',
            }}
          >
            <MarqueeText text={currentSong.title} />
          </h2>

          {/* Artist */}
          <p
            className="mb-3 truncate main-song-artist"
            style={{
              fontSize: '0.9rem',
              color: 'rgba(255,255,255,0.5)',
              letterSpacing: '0.01em',
            }}
          >
            {currentSong.artist}
          </p>

          {/* Metadata badges */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="badge badge-cyan">
              {currentSong.genre}
            </span>
            {currentSong.album && (
              <span className="badge">
                {currentSong.album}
              </span>
            )}
            <span className="badge">
              <Radio className="w-2.5 h-2.5 mr-1" style={{ display: 'inline' }} />
              320 kbps
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
