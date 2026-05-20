import { motion } from 'framer-motion'
import { Download, Upload } from 'lucide-react'
import { ImportDrop } from '../components/library/ImportDrop'
import { GlassPanel } from '../components/ui/GlassPanel'
import { useLibraryStore } from '../stores/libraryStore'
import { SongList } from '../components/library/SongList'

export function Downloads() {
  const { songs } = useLibraryStore()
  const localSongs = songs.filter(s => s.src && (s.src.startsWith('file://') || s.src.startsWith('blob:')))

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 flex-shrink-0"
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(52,211,153,0.3), rgba(16,185,129,0.15))' }}
        >
          <Download className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg">Local Library</h1>
          <p className="text-white/40 text-xs">{localSongs.length} local files</p>
        </div>
      </motion.div>

      {/* Import drop zone */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-shrink-0"
      >
        <ImportDrop />
      </motion.div>

      {/* Local songs */}
      {localSongs.length > 0 && (
        <GlassPanel className="flex-1 overflow-hidden flex flex-col p-4">
          <h3 className="text-white/60 text-xs font-medium uppercase tracking-wider mb-3">Local Files</h3>
          <div className="flex-1 overflow-y-auto">
            <SongList songs={localSongs} />
          </div>
        </GlassPanel>
      )}
    </div>
  )
}
