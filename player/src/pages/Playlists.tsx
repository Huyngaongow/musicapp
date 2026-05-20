import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ListMusic, Plus, Trash2 } from 'lucide-react'
import { useLibraryStore } from '../stores/libraryStore'
import { PlaylistCard } from '../components/library/PlaylistCard'
import { GlassPanel } from '../components/ui/GlassPanel'

export function Playlists() {
  const { playlists, addPlaylist, removePlaylist } = useLibraryStore()
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')

  const handleCreate = () => {
    if (name.trim()) {
      addPlaylist(name.trim())
      setName('')
      setShowCreate(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between flex-shrink-0"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(0,102,255,0.15))' }}
          >
            <ListMusic className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg">Playlists</h1>
            <p className="text-white/40 text-xs">{playlists.length} playlists</p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white transition-all"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <Plus className="w-3.5 h-3.5" />
          New Playlist
        </motion.button>
      </motion.div>

      {/* Create modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-shrink-0"
          >
            <GlassPanel className="p-4">
              <h3 className="text-white text-sm font-medium mb-3">New Playlist</h3>
              <div className="flex gap-2">
                <input
                  autoFocus
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCreate()
                    if (e.key === 'Escape') setShowCreate(false)
                  }}
                  placeholder="Playlist name…"
                  className="flex-1 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 outline-none"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
                />
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 rounded-xl text-sm text-white font-medium"
                  style={{ background: 'linear-gradient(135deg, #00d4ff, #0066ff)' }}
                >
                  Create
                </button>
                <button
                  onClick={() => setShowCreate(false)}
                  className="px-3 py-2 rounded-xl text-sm text-white/50 hover:text-white/80 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </GlassPanel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <AnimatePresence>
            {playlists.map((playlist, i) => (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.06 }}
              >
                <PlaylistCard playlist={playlist} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
