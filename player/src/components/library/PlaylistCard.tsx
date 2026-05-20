import { motion } from 'framer-motion'
import { Play, MoreHorizontal } from 'lucide-react'
import { type Playlist } from '../../data/mockPlaylists'
import { useLibraryStore } from '../../stores/libraryStore'
import { usePlayerStore } from '../../stores/playerStore'

interface PlaylistCardProps {
  playlist: Playlist
}

export function PlaylistCard({ playlist }: PlaylistCardProps) {
  const { songs } = useLibraryStore()
  const { setQueue, setCurrentSong, setIsPlaying } = usePlayerStore()

  const playlistSongs = songs.filter(s => playlist.songIds.includes(s.id))

  const handlePlay = () => {
    if (playlistSongs.length > 0) {
      setQueue(playlistSongs)
      setCurrentSong(playlistSongs[0])
      setIsPlaying(true)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Cover */}
      <div className="relative aspect-square overflow-hidden">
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
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePlay}
            className="w-12 h-12 rounded-full flex items-center justify-center text-white"
            style={{
              background: 'linear-gradient(135deg, #00d4ff, #0066ff)',
              boxShadow: '0 0 24px rgba(0,212,255,0.5)',
            }}
          >
            <Play className="w-5 h-5 ml-0.5" />
          </motion.button>
        </motion.div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-white text-sm font-medium truncate">{playlist.name}</h3>
        <p className="text-white/40 text-xs mt-0.5">{playlist.songIds.length} songs</p>
      </div>
    </motion.div>
  )
}
