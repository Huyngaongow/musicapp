import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Compass, Heart, ListMusic, Download, Plus, Music2, Clock
} from 'lucide-react'
import { useUIStore, type NavItem } from '../../stores/uiStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { useState } from 'react'

const mainNavItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
  { id: 'recent', label: 'Recently Played', icon: <Clock className="w-4 h-4" /> },
]

const libraryNavItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
  { id: 'favorites', label: 'Favorites', icon: <Heart className="w-4 h-4" /> },
  { id: 'playlists', label: 'Playlists', icon: <ListMusic className="w-4 h-4" /> },
  { id: 'downloads', label: 'Downloads', icon: <Download className="w-4 h-4" /> },
]

export function Sidebar() {
  const { activeNav, setActiveNav, isSidebarCollapsed } = useUIStore()
  const { addPlaylist } = useLibraryStore()
  const [showNewPlaylist, setShowNewPlaylist] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      addPlaylist(newPlaylistName.trim())
      setNewPlaylistName('')
      setShowNewPlaylist(false)
    }
  }

  return (
    <motion.aside
      animate={{ width: isSidebarCollapsed ? 64 : 220 }}
      transition={{ type: 'spring', stiffness: 350, damping: 32 }}
      className="relative flex flex-col h-full flex-shrink-0 overflow-hidden"
      style={{
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--bar-border)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTopLeftRadius: '16px',
        borderBottomLeftRadius: '16px',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-5">
        <motion.div
          whileHover={{ scale: 1.08, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #00d4ff 0%, #4f7fff 60%, #a855f7 100%)',
            boxShadow: '0 0 20px rgba(0,212,255,0.4), 0 4px 12px rgba(0,0,0,0.4)',
          }}
        >
          <Music2 className="w-4.5 h-4.5 text-white" />
        </motion.div>
        <AnimatePresence>
          {!isSidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col min-w-0"
            >
              <span
                className="font-bold leading-tight truncate"
                style={{ color: 'var(--text-main)', fontSize: '0.9rem', letterSpacing: '-0.02em' }}
              >
                气水音乐
              </span>
              <span
                className="truncate"
                style={{ color: 'var(--text-muted)', fontSize: '0.68rem', letterSpacing: '0.04em' }}
              >
                MUSIC PLAYER
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Nav */}
      <nav className="px-2 mb-1">
        <AnimatePresence>
          {!isSidebarCollapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-3 mb-1.5 uppercase"
              style={{ color: 'var(--text-muted)', fontSize: '0.62rem', letterSpacing: '0.1em', fontWeight: 600 }}
            >
              Menu
            </motion.p>
          )}
        </AnimatePresence>
        {mainNavItems.map(item => (
          <NavButton
            key={item.id}
            item={item}
            active={activeNav === item.id}
            collapsed={isSidebarCollapsed}
            onClick={() => setActiveNav(item.id)}
          />
        ))}
      </nav>

      <div
        className="mx-4 mb-2 h-px"
        style={{ background: 'var(--bar-border)' }}
      />

      {/* Library Nav */}
      <nav className="px-2 flex-1">
        <div className="flex items-center justify-between px-3 mb-1.5">
          <AnimatePresence>
            {!isSidebarCollapsed && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="uppercase"
                style={{ color: 'var(--text-muted)', fontSize: '0.62rem', letterSpacing: '0.1em', fontWeight: 600 }}
              >
                My Music
              </motion.p>
            )}
          </AnimatePresence>
          <motion.button
            whileHover={{ scale: 1.15, backgroundColor: 'rgba(0,212,255,0.12)' }}
            whileTap={{ scale: 0.88 }}
            onClick={() => setShowNewPlaylist(true)}
            className="w-5 h-5 rounded-md flex items-center justify-center transition-colors"
            style={{ color: 'var(--icon-color)' }}
            title="New Playlist"
          >
            <Plus className="w-3 h-3" />
          </motion.button>
        </div>

        {libraryNavItems.map(item => (
          <NavButton
            key={item.id}
            item={item}
            active={activeNav === item.id}
            collapsed={isSidebarCollapsed}
            onClick={() => setActiveNav(item.id)}
          />
        ))}
      </nav>

      {/* New playlist input */}
      <AnimatePresence>
        {showNewPlaylist && !isSidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="px-3 pb-4"
          >
            <input
              autoFocus
              type="text"
              value={newPlaylistName}
              onChange={e => setNewPlaylistName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleCreatePlaylist()
                if (e.key === 'Escape') setShowNewPlaylist(false)
              }}
              placeholder="Playlist name…"
              className="w-full rounded-xl px-3 py-2 text-xs outline-none"
              style={{
                color: 'var(--text-main)',
                background: 'var(--bar-border)',
                border: '1px solid var(--icon-active)',
                boxShadow: '0 0 12px rgba(0,212,255,0.1)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
        style={{ background: 'linear-gradient(to top, var(--bg-sidebar), transparent)' }}
      />
    </motion.aside>
  )
}

function NavButton({
  item,
  active,
  collapsed,
  onClick,
}: {
  item: { id: string; label: string; icon: React.ReactNode }
  active: boolean
  collapsed: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={!active ? { x: 2 } : {}}
      whileTap={{ scale: 0.97 }}
      className="relative w-full flex items-center mb-0.5 group"
      style={{
        gap: 12,
        padding: '0 16px',
        height: 56,
        borderRadius: 12,
        background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
        color: active ? 'var(--text-main)' : 'var(--text-sub)',
        transition: 'background 0.2s ease, color 0.2s ease',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(128,128,128,0.05)'
          e.currentTarget.style.color = 'var(--text-main)'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = 'var(--text-sub)'
        }
      }}
    >
      {/* Animated active indicator pill */}
      {active && (
        <motion.div
          layoutId="nav-active-pill"
          className="absolute left-0 top-1/2"
          style={{
            marginTop: -12,
            width: 3,
            height: 24,
            borderRadius: '0 3px 3px 0',
            background: 'linear-gradient(to bottom, #00d4ff, #4f7fff)',
            boxShadow: '0 0 10px rgba(0,212,255,0.7)',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}

      {/* Icon */}
      <motion.span
        animate={{
          color: active ? 'var(--icon-active)' : 'var(--icon-color)',
          scale: active ? 1.05 : 1,
        }}
        transition={{ duration: 0.2 }}
        className="flex-shrink-0 flex items-center justify-center"
        style={{ filter: active ? 'drop-shadow(0 0 4px rgba(0,212,255,0.6))' : 'none' }}
      >
        {item.icon}
      </motion.span>

      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18 }}
            className="truncate"
            style={{ 
              fontWeight: 600,
              fontSize: '0.85rem', 
              letterSpacing: '-0.01em',
              lineHeight: 1
            }}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
