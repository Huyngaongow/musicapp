import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, Heart, ListPlus, Music2 } from 'lucide-react'
import { type Song } from '../../data/mockSongs'
import { usePlayerStore } from '../../stores/playerStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { formatTime } from '../../utils/formatTime'

interface SongListProps {
  songs: Song[]
  showAlbum?: boolean
}

/* Animated equaliser bars rendered when a track is playing */
function EqBars({ active }: { active: boolean }) {
  return (
    <div className="eq-bars" aria-hidden="true">
      {[40, 70, 55, 80].map((h, i) => (
        <div
          key={i}
          className="eq-bar"
          style={{
            height: active ? `${h}%` : '20%',
            animationPlayState: active ? 'running' : 'paused',
            animationDelay: `${i * 0.12}s`,
          }}
        />
      ))}
    </div>
  )
}

export function SongList({ songs, showAlbum = true }: SongListProps) {
  const {
    currentSong,
    isPlaying,
    setCurrentSong,
    setQueue,
    setIsPlaying,
    addToQueue,
  } = usePlayerStore()
  const { toggleFavorite } = useLibraryStore()
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [addedId, setAddedId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const playSong = (song: Song) => {
    setQueue(songs)
    if (currentSong?.id === song.id) {
      setIsPlaying(!isPlaying)
    } else {
      setCurrentSong(song)
      setIsPlaying(true)
    }
  }

  const handleAddToQueue = (e: React.MouseEvent, song: Song) => {
    e.stopPropagation()
    addToQueue(song)
    setAddedId(song.id)
    setTimeout(() => setAddedId(null), 1200)
  }

  if (songs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 gap-4"
      >
        <div
          className="rounded-full p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          <Music2 className="w-8 h-8" style={{ color: 'rgba(255,255,255,0.18)' }} />
        </div>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.22)' }}>No songs found</p>
      </motion.div>
    )
  }

  return (
    <div ref={listRef} className="space-y-px" role="list" aria-label="Song list">
      {songs.map((song, index) => {
        const isActive = currentSong?.id === song.id
        const isHovered = hoveredId === song.id
        const wasAdded = addedId === song.id

        return (
          <motion.div
            key={song.id}
            role="listitem"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ delay: Math.min(index * 0.025, 0.25), duration: 0.22, ease: 'easeOut' }}
            onHoverStart={() => setHoveredId(song.id)}
            onHoverEnd={() => setHoveredId(null)}
            onClick={() => playSong(song)}
            className={`song-row ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'true' : undefined}
            style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
          >
            {/* Active track background shimmer */}
            {isActive && (
              <motion.div
                layoutId="song-active-bg"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, rgba(0,212,255,0.07) 0%, rgba(0,212,255,0.03) 60%, transparent 100%)',
                  borderLeft: '2px solid rgba(0,212,255,0.5)',
                }}
              />
            )}

            {/* ── Track number / play state indicator ── */}
            <div className="w-8 flex-shrink-0 flex items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {isActive && isPlaying ? (
                  <motion.div
                    key="eq"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                  >
                    <EqBars active={true} />
                  </motion.div>
                ) : isActive && !isPlaying ? (
                  <motion.div
                    key="paused"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Pause
                      className="w-3.5 h-3.5"
                      style={{ color: '#00d4ff' }}
                      fill="#00d4ff"
                    />
                  </motion.div>
                ) : isHovered ? (
                  <motion.div
                    key="play"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  >
                    <Play
                      className="w-3.5 h-3.5"
                      style={{ color: 'rgba(255,255,255,0.75)' }}
                      fill="rgba(255,255,255,0.75)"
                    />
                  </motion.div>
                ) : (
                  <motion.span
                    key="num"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs tabular-nums select-none"
                    style={{ color: 'rgba(255,255,255,0.22)' }}
                  >
                    {index + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* ── Album art ── */}
            <div className="relative flex-shrink-0">
              <img
                src={song.cover}
                alt={`${song.title} cover`}
                className="rounded-lg object-cover"
                style={{
                  width: 42,
                  height: 42,
                  transition: 'box-shadow 0.35s ease, transform 0.2s ease',
                  transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: isActive
                    ? '0 0 14px rgba(0,212,255,0.35), 0 4px 14px rgba(0,0,0,0.55)'
                    : '0 4px 12px rgba(0,0,0,0.45)',
                }}
              />
              {isActive && (
                <motion.div
                  layoutId="active-song-ring"
                  className="absolute inset-0 rounded-lg pointer-events-none"
                  style={{ border: '1.5px solid rgba(0,212,255,0.65)', borderRadius: 8 }}
                />
              )}
            </div>

            {/* ── Title + Artist ── */}
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-medium truncate leading-tight"
                style={{
                  color: isActive ? '#00d4ff' : 'rgba(255,255,255,0.88)',
                  letterSpacing: '-0.01em',
                  transition: 'color 0.2s ease',
                }}
              >
                {song.title}
              </p>
              <p
                className="text-xs truncate mt-0.5"
                style={{ color: 'rgba(255,255,255,0.36)', lineHeight: 1.4 }}
              >
                {song.artist}
                {showAlbum && song.album && (
                  <span style={{ color: 'rgba(255,255,255,0.18)' }}> · {song.album}</span>
                )}
              </p>
            </div>

            {/* ── Genre badge (md+) ── */}
            <AnimatePresence>
              {(isHovered || isActive) && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8, x: 6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: 6 }}
                  transition={{ duration: 0.15 }}
                  className="badge hidden md:inline-flex flex-shrink-0"
                >
                  {song.genre}
                </motion.span>
              )}
            </AnimatePresence>

            {/* ── Actions ── */}
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <AnimatePresence>
                {(isHovered || song.isFavorite) && (
                  <motion.button
                    key="fav"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    whileHover={{ scale: 1.22 }}
                    whileTap={{ scale: 0.82 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(song.id) }}
                    className="p-1.5 rounded-lg"
                    title={song.isFavorite ? 'Remove from favourites' : 'Add to favourites'}
                    style={{ color: song.isFavorite ? '#f87171' : 'rgba(255,255,255,0.32)' }}
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      fill={song.isFavorite ? 'currentColor' : 'none'}
                    />
                  </motion.button>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {isHovered && (
                  <motion.button
                    key="add-queue"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    whileHover={{ scale: 1.22 }}
                    whileTap={{ scale: 0.82 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    onClick={(e) => handleAddToQueue(e, song)}
                    className="p-1.5 rounded-lg"
                    title="Add to queue"
                    style={{
                      color: wasAdded ? '#34d399' : 'rgba(255,255,255,0.32)',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <ListPlus className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>

              <span
                className="text-xs tabular-nums w-10 text-right select-none"
                style={{ color: 'rgba(255,255,255,0.26)' }}
              >
                {formatTime(song.duration)}
              </span>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
