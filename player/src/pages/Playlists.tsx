import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ListMusic, Plus, Trash2, ChevronLeft, Pencil, Check, Camera } from 'lucide-react'
import { useLibraryStore } from '../stores/libraryStore'
import { PlaylistCard } from '../components/library/PlaylistCard'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SongList } from '../components/library/SongList'

export function Playlists() {
  const { playlists, songs, addPlaylist, renamePlaylist, removePlaylist, removeFromPlaylist, updatePlaylistCover } = useLibraryStore()
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null)
  
  // Edit states
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const selectedPlaylist = playlists.find(p => p.id === selectedPlaylistId)

  const handleCreate = () => {
    if (name.trim()) {
      addPlaylist(name.trim())
      setName('')
      setShowCreate(false)
    }
  }

  const handleRename = (id: string) => {
    if (editName.trim()) {
      renamePlaylist(id, editName.trim())
    }
    setEditingPlaylistId(null)
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this playlist?')) {
      removePlaylist(id)
      if (selectedPlaylistId === id) setSelectedPlaylistId(null)
    }
  }

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && selectedPlaylistId) {
      if (window.electronAPI?.readFileBase64) {
        // Read file via Electron API to get Base64
        const base64 = await window.electronAPI.readFileBase64(file.path)
        if (base64) {
          updatePlaylistCover(selectedPlaylistId, `data:${file.type};base64,${base64}`)
        }
      } else {
        // Fallback for non-Electron environment (e.g. browser)
        const reader = new FileReader()
        reader.onload = (event) => {
          if (event.target?.result) {
            updatePlaylistCover(selectedPlaylistId, event.target.result as string)
          }
        }
        reader.readAsDataURL(file)
      }
    }
    // Reset input
    e.target.value = ''
  }

  // If a playlist is selected, show its details
  if (selectedPlaylist) {
    const playlistSongs = songs.filter(s => selectedPlaylist.songIds.includes(s.id))
    const isEditing = editingPlaylistId === selectedPlaylist.id

    return (
      <div className="flex flex-col gap-4 p-4 h-full overflow-hidden">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 flex-shrink-0"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedPlaylistId(null)}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>
          
          <div 
            className="relative group w-16 h-16 rounded-xl overflow-hidden cursor-pointer flex-shrink-0" 
            onClick={() => document.getElementById('playlist-cover-upload')?.click()}
            title="Change cover"
          >
            <img src={selectedPlaylist.cover} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <input 
              id="playlist-cover-upload"
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleCoverChange} 
            />
          </div>
          
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  type="text"
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleRename(selectedPlaylist.id)
                    if (e.key === 'Escape') setEditingPlaylistId(null)
                  }}
                  className="rounded-lg px-3 py-1.5 text-sm text-white bg-white/10 outline-none border border-white/20"
                />
                <button
                  onClick={() => handleRename(selectedPlaylist.id)}
                  className="p-2 rounded-lg bg-green-500/80 hover:bg-green-500 text-white"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <h1 className="text-white font-bold text-xl">{selectedPlaylist.name}</h1>
                <button
                  onClick={() => {
                    setEditName(selectedPlaylist.name)
                    setEditingPlaylistId(selectedPlaylist.id)
                  }}
                  className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(selectedPlaylist.id)}
                  className="p-1.5 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
            <p className="text-white/40 text-sm mt-1">{playlistSongs.length} songs</p>
          </div>
        </motion.div>

        {/* Songs */}
        <GlassPanel className="flex-1 overflow-hidden flex flex-col p-4">
          {playlistSongs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-white/25">
              <ListMusic className="w-12 h-12" />
              <p className="text-sm">This playlist is empty</p>
              <p className="text-xs">Add songs from your library</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              {/* Pass the playlistId down or add a remove action directly.
                  Wait, SongList doesn't have an onRemove prop. I will modify SongList later.
                  For now, we can render SongList. */}
              <SongList 
                songs={playlistSongs} 
                playlistId={selectedPlaylist.id} 
              />
            </div>
          )}
        </GlassPanel>
      </div>
    )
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
                <PlaylistCard 
                  playlist={playlist} 
                  onClick={() => setSelectedPlaylistId(playlist.id)}
                  onDelete={() => handleDelete(playlist.id)}
                  onEdit={() => {
                    setEditName(playlist.name)
                    setEditingPlaylistId(playlist.id)
                  }}
                />
                
                {/* Inline edit for the grid card */}
                {editingPlaylistId === playlist.id && !selectedPlaylistId && (
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleRename(playlist.id)
                        if (e.key === 'Escape') setEditingPlaylistId(null)
                      }}
                      className="flex-1 rounded-lg px-2 py-1 text-sm text-white bg-white/10 outline-none border border-white/20"
                    />
                    <button
                      onClick={() => handleRename(playlist.id)}
                      className="p-1 rounded-lg bg-green-500/80 hover:bg-green-500 text-white"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
