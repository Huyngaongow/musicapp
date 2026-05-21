import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Play, Loader2 } from 'lucide-react'
import { useLibraryStore } from '../../stores/libraryStore'
import { usePlayerStore } from '../../stores/playerStore'

export function SearchBar() {
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { searchQuery, setSearchQuery, searchOnline, isSearching, searchResults, addSongs, clearSearchResults } = useLibraryStore()
  const { addToQueue, playFromQueue, queue } = usePlayerStore()

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchOnline(searchQuery)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery, searchOnline])

  const clear = () => {
    setSearchQuery('')
    clearSearchResults()
    inputRef.current?.focus()
  }

  // Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleResultClick = (song: any) => {
    // Add to library
    addSongs([song])
    // Add to queue and play
    addToQueue(song)
    // Find index in queue (it's the last one)
    setTimeout(() => {
      const q = usePlayerStore.getState().queue
      const idx = q.findIndex(s => s.id === song.id)
      if (idx !== -1) playFromQueue(idx)
    }, 50)
    // Clear and blur
    clear()
    inputRef.current?.blur()
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  return (
    <div className="relative flex flex-col search-box-container" style={{ WebkitAppRegion: 'no-drag' } as any}>
      {/* Overlay */}
      <AnimatePresence>
        {(isFocused || isSearching) && createPortal(
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(6px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="search-blur-overlay"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 998,
              background: 'rgba(0,0,0,0.35)',
              WebkitBackdropFilter: 'blur(6px)',
              pointerEvents: 'auto',
            }}
            onClick={() => {
              setIsFocused(false)
              inputRef.current?.blur()
            }}
          />,
          document.body
        )}
      </AnimatePresence>

      <motion.div
        animate={{ width: isFocused ? 340 : 260 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative flex items-center z-50"
      >
        <div
          className="relative flex items-center w-full rounded-full px-4 py-1.5"
          style={{
            background: isFocused ? 'var(--bg-card)' : 'var(--bar-border)',
            border: `1px solid ${isFocused ? 'var(--icon-active)' : 'var(--bar-border)'}`,
            boxShadow: isFocused
              ? '0 0 0 3px rgba(0,212,255,0.08), 0 0 20px rgba(0,212,255,0.12)'
              : 'none',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            transition: 'all 0.25s ease',
          }}
        >
          <motion.div
            animate={{ rotate: isFocused ? 8 : 0, scale: isFocused ? 1.1 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <Search
              className="w-3.5 h-3.5 flex-shrink-0"
              style={{ color: isFocused ? 'var(--icon-active)' : 'var(--icon-color)' }}
            />
          </motion.div>
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              // Delay blur to allow clicking on results
              setTimeout(() => setIsFocused(false), 200)
            }}
            placeholder="Search online..."
            className="flex-1 bg-transparent text-sm outline-none px-2.5"
            style={{ color: 'var(--text-main)', letterSpacing: '-0.01em' }}
          />
          <AnimatePresence mode="wait">
            {isSearching ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="flex-shrink-0"
                style={{ color: 'var(--icon-color)' }}
              >
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              </motion.div>
            ) : searchQuery && (
              <motion.button
                key="clear"
                initial={{ opacity: 0, scale: 0.7, rotate: -90 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.7, rotate: 90 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="transition-colors flex-shrink-0"
                style={{ color: 'var(--icon-color)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-main)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--icon-color)'}
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {!isFocused && !searchQuery && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div className="flex items-center gap-1 rounded px-1.5 py-0.5" style={{ background: 'var(--bar-border)' }}>
                  <span className="text-[9px] font-semibold" style={{ color: 'var(--text-sub)' }}>Ctrl K</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Dropdown Results */}
      <AnimatePresence>
        {isFocused && searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 8, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute top-full left-0 right-0 search-results-dropdown"
            style={{
              zIndex: 10000,
              isolation: 'isolate',
              borderRadius: 14,
              overflow: 'hidden',
            }}
          >
            <div className="max-h-[360px] overflow-y-auto scrollbar-hide py-2">
              {searchResults.length === 0 && !isSearching && (
                <div className="py-8 text-center text-sm" style={{ color: 'var(--text-sub)' }}>
                  No online results found
                </div>
              )}
              {searchResults.map((result, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className="flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl cursor-pointer transition-colors group"
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bar-border)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-black/40">
                    <img src={result.cover} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play className="w-4 h-4 text-white ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[13px] font-semibold truncate" style={{ color: 'var(--text-main)' }}>{result.title}</h4>
                    <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-sub)' }}>{result.artist}</p>
                  </div>
                  <div className="text-[11px] font-mono flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {formatTime(result.duration)}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
