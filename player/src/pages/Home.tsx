import { motion } from 'framer-motion'
import { TrendingUp, Music } from 'lucide-react'
import { useLibraryStore } from '../stores/libraryStore'
import { usePlayerStore } from '../stores/playerStore'
import { AlbumArt } from '../components/player/AlbumArt'
import { LyricsPanel } from '../components/player/LyricsPanel'
import { SongList } from '../components/library/SongList'
import { GlassPanel } from '../components/ui/GlassPanel'

export function Home() {
  const { filteredSongs, searchQuery } = useLibraryStore()
  const { currentSong } = usePlayerStore()
  const displaySongs = filteredSongs()

  return (
    <div className="flex h-full gap-3 p-3 overflow-hidden">

      {/* ── Left column: Album Art ── */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: [0, 0, 0.2, 1] }}
        className="flex flex-col gap-3 flex-shrink-0"
        style={{ width: 320 }}
      >
        {currentSong ? (
          <GlassPanel
            variant="elevated"
            className="flex-1 flex items-center justify-center py-8 px-4"
          >
            <AlbumArt />
          </GlassPanel>
        ) : (
          <GlassPanel
            variant="elevated"
            className="flex-1 flex flex-col items-center justify-center gap-4 py-8 px-4"
          >
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center"
              style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)' }}
            >
              <Music className="w-10 h-10" style={{ color: 'rgba(0,212,255,0.5)' }} />
            </div>
            <div className="text-center">
              <p className="font-semibold" style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>No song playing</p>
              <p className="mt-1" style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.75rem' }}>Select a song below to start</p>
            </div>
          </GlassPanel>
        )}
      </motion.div>

      {/* ── Center column: Lyrics ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0, 0, 0.2, 1] }}
        className="flex flex-col flex-shrink-0 overflow-hidden"
        style={{ width: 260 }}
      >
        {currentSong ? (
          <GlassPanel className="flex-1 overflow-hidden px-5 pt-5 pb-2">
            <LyricsPanel />
          </GlassPanel>
        ) : (
          <GlassPanel className="flex-1 flex items-center justify-center">
            <p style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.8rem' }}>Lyrics will appear here</p>
          </GlassPanel>
        )}
      </motion.div>

      {/* ── Right column: Song list ── */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0, 0, 0.2, 1] }}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <GlassPanel className="flex-1 flex flex-col overflow-hidden">
          {/* List header */}
          <div
            className="flex items-center gap-2.5 px-5 pt-5 pb-3 flex-shrink-0"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
          >
            <TrendingUp className="w-4 h-4" style={{ color: '#00d4ff' }} />
            <h2
              className="font-semibold"
              style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', letterSpacing: '-0.01em' }}
            >
              {searchQuery ? `Results for "${searchQuery}"` : 'All Songs'}
            </h2>
            <span
              className="ml-auto tabular-nums"
              style={{ color: 'rgba(255,255,255,0.22)', fontSize: '0.75rem' }}
            >
              {displaySongs.length} songs
            </span>
          </div>

          {/* Scrollable song list */}
          <div className="flex-1 overflow-y-auto px-3 py-2">
            <SongList songs={displaySongs} />
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  )
}
