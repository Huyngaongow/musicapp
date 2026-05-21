import { motion } from 'framer-motion'
import { Play, Pencil, Trash2 } from 'lucide-react'
import { type Playlist } from '../../data/mockPlaylists'
import { useLibraryStore } from '../../stores/libraryStore'
import { usePlayerStore } from '../../stores/playerStore'

interface PlaylistCardProps {
  playlist: Playlist
  onClick?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export function PlaylistCard({ playlist, onClick, onEdit, onDelete }: PlaylistCardProps) {
  const { songs } = useLibraryStore()
  const { setQueue, setCurrentSong, setIsPlaying } = usePlayerStore()

  const playlistSongs = songs.filter(s => playlist.songIds.includes(s.id))

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (playlistSongs.length > 0) {
      setQueue(playlistSongs)
      setCurrentSong(playlistSongs[0])
      setIsPlaying(true)
    }
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.()
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete?.()
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden cursor-pointer flex flex-col"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Cover */}
      <div className="relative flex-shrink-0 aspect-square overflow-hidden">
        {playlistSongs.length >= 4 ? (
          // 2x2 grid cover
          <div className="grid grid-cols-2 w-full h-full">
            {playlistSongs.slice(0, 4).map((song, i) => (
              <img key={i} src={song.cover} alt="" className="w-full h-full object-cover" />
            ))}
          </div>
        ) : (
          <img
            src={playlist.cover}
            alt={playlist.name}
            className="w-full h-full object-cover"
          />
        )}

        {/* Hover overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePlay}
            className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
              boxShadow: '0 0 24px rgba(0,212,255,0.5)',
            }}
          >
            <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
          </motion.button>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleEdit}
              title="Edit Playlist"
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white backdrop-blur-md"
            >
              <Pencil className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleDelete}
              title="Delete Playlist"
              className="w-8 h-8 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center text-white backdrop-blur-md"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Info */}
      <div className="p-3 flex-1 flex flex-col">
        <h3 className="text-white text-sm font-medium truncate">{playlist.name}</h3>
        <p className="text-white/40 text-xs mt-0.5">{playlist.songIds.length} songs</p>
      </div>
    </motion.div>
  )
}
