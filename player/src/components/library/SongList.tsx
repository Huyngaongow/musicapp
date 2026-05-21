import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, Heart, ListPlus, Music2, Trash2, Plus } from 'lucide-react'
import { type Song } from '../../data/mockSongs'
import { usePlayerStore } from '../../stores/playerStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { formatTime } from '../../utils/formatTime'

interface SongListProps {
  songs: Song[]
  showAlbum?: boolean
  playlistId?: string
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

export function SongList({ songs, showAlbum = true, playlistId }: SongListProps) {
  const {
    currentSong,
    isPlaying,
    setCurrentSong,
    setQueue,
    setIsPlaying,
    addToQueue,
    removeFromQueue,
  } = usePlayerStore()

  const { removeSong, toggleFavorite, playlists, addToPlaylist, removeFromPlaylist } = useLibraryStore()
  
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [addedState, setAddedState] = useState<Record<string, boolean>>({})
  
  // State for the "Add to Playlist" popover
  const [playlistMenuSongId, setPlaylistMenuSongId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const playSong = (song: Song) => {
    if (currentSong?.id !== song.id) {
      setQueue(songs)
      setCurrentSong(song)
    }
    setIsPlaying(true)
  }

  const handleAddToQueue = (e: React.MouseEvent, song: Song) => {
    e.stopPropagation()
    addToQueue(song)
    setAddedState(prev => ({ ...prev, [song.id]: true }))
    setTimeout(() => setAddedState(prev => ({ ...prev, [song.id]: false })), 1200)
  }

  const handleAddToPlaylist = (e: React.MouseEvent, pId: string, songId: string) => {
    e.stopPropagation()
    addToPlaylist(pId, songId)
    setPlaylistMenuSongId(null)
  }

  const handleDelete = (e: React.MouseEvent, songId: string) => {
    e.stopPropagation()
    if (playlistId) {
      removeFromPlaylist(playlistId, songId)
    } else {
      removeFromQueue(songId)
      removeSong(songId)
    }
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
          style={{ background: 'var(--bg-card)', border: '1px solid var(--bar-border)' }}
        >
          <Music2 className="w-8 h-8" style={{ color: 'var(--icon-color)' }} />
        </div>
        <p className="text-sm" style={{ color: 'var(--text-sub)' }}>No songs found</p>
      </motion.div>
    )
  }

  return (
    <div ref={listRef} className="space-y-px song-list-panel" role="list" aria-label="Song list" style={{ position: 'relative', zIndex: 1 }}>
      <AnimatePresence initial={false}>
        {songs.map((song, index) => {
          const isActive = currentSong?.id === song.id
          const isHovered = hoveredId === song.id || playlistMenuSongId === song.id
          const wasAdded = addedState[song.id]

          return (
            <motion.div
              key={song.id}
              role="listitem"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, height: 'auto', marginBottom: 1 }}
              exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
              transition={{ delay: Math.min(index * 0.025, 0.25), duration: 0.22, ease: 'easeOut' }}
              onHoverStart={() => setHoveredId(song.id)}
              onHoverEnd={() => setHoveredId(null)}
              onClick={() => playSong(song)}
              className={`song-row song-item-row ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'true' : undefined}
              style={{ cursor: 'pointer', position: 'relative' }}
            >
            {/* Active track background shimmer */}
            {isActive && (
              <motion.div
                layoutId="song-active-bg"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 60%, transparent 100%)',
                  borderRadius: 8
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
                      style={{ color: 'var(--text-main)' }}
                      fill="var(--text-main)"
                    />
                  </motion.div>
                ) : (
                  <motion.span
                    key="num"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs tabular-nums select-none"
                    style={{ color: 'var(--text-sub)' }}
                  >
                    {index + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* ── Album art ── */}
            <div className="relative flex-shrink-0 bg-white/5 rounded-lg overflow-hidden">
              <img
                src={song.cover}
                alt={`${song.title} cover`}
                className="rounded-lg object-cover w-full h-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48bGluZSB4MT0iMiIgeTE9IjEyIiB4Mj0iMjIiIHkyPSIxMiIvPjxlbGxpcHNlIGN4PSIxMiIgY3k9IjEyIiByeD0iNCIgcnk9IjEwIi8+PC9zdmc+'
                }}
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
                className="text-sm font-medium truncate leading-tight unactive-song-item"
                style={{
                  color: isActive ? 'var(--icon-active)' : 'var(--text-main)',
                  letterSpacing: '-0.01em',
                  transition: 'color 0.2s ease',
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                {song.title}
              </p>
              <p
                className="text-xs truncate mt-0.5 unactive-song-item"
                style={{ color: 'var(--text-sub)', lineHeight: 1.4 }}
              >
                {song.artist}
                {showAlbum && song.album && (
                  <span style={{ color: 'var(--text-muted)' }}> · {song.album}</span>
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
            <div className="flex items-center gap-2 flex-shrink-0 pr-2">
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
                    style={{ color: song.isFavorite ? '#f87171' : 'var(--icon-color)' }}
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
                      color: wasAdded ? '#34d399' : 'var(--icon-color)',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <ListPlus className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Add to Playlist Popover Button */}
              <AnimatePresence>
                {isHovered && !playlistId && (
                  <div className="relative">
                    <motion.button
                      key="add-playlist"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      whileHover={{ scale: 1.22 }}
                      whileTap={{ scale: 0.82 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setPlaylistMenuSongId(playlistMenuSongId === song.id ? null : song.id)
                      }}
                      className="p-1.5 rounded-lg flex items-center justify-center"
                      title="Add to playlist"
                      style={{ color: playlistMenuSongId === song.id ? '#00d4ff' : 'var(--icon-color)', transition: 'color 0.2s ease' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </motion.button>

                    {/* Popover Menu */}
                    <AnimatePresence>
                      {playlistMenuSongId === song.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden shadow-xl z-50"
                          style={{
                            background: 'var(--search-bg)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid var(--bar-border)'
                          }}
                        >
                          <div className="p-2 border-b uppercase tracking-wider" style={{ borderColor: 'var(--bar-border)', fontSize: '11px', color: 'var(--text-sub)', fontWeight: 500 }}>Add to...</div>
                          <div className="max-h-48 overflow-y-auto flex flex-col py-1">
                            {playlists.length === 0 ? (
                              <div className="p-3 text-xs text-center" style={{ color: 'var(--text-muted)' }}>No playlists</div>
                            ) : (
                              playlists.map(p => (
                                <button
                                  key={p.id}
                                  onClick={(e) => handleAddToPlaylist(e, p.id, song.id)}
                                  className="w-full text-left px-3 py-2 text-sm transition-colors truncate"
                                  style={{ color: 'var(--text-main)' }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'var(--bar-border)'
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent'
                                  }}
                                >
                                  {p.name}
                                </button>
                              ))
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {isHovered && (
                  <motion.button
                    key="delete"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    whileHover={{ scale: 1.22 }}
                    whileTap={{ scale: 0.82 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    onClick={(e) => handleDelete(e, song.id)}
                    className="p-1.5 rounded-lg"
                    title="Remove song"
                    style={{
                      color: 'var(--icon-color)',
                      transition: 'color 0.2s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--icon-color)')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>

              <span
                className="text-xs tabular-nums w-12 text-right select-none song-duration-time"
              >
                {formatTime(song.duration)}
              </span>
            </div>
          </motion.div>
        )
      })}
    </AnimatePresence>
  </div>
)
}
