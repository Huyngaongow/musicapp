import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { PlayerControls } from './components/player/PlayerControls'
import { QueuePanel } from './components/player/QueuePanel'
import { MiniPlayer } from './components/player/MiniPlayer'
import { NowPlayingWidget } from './components/player/NowPlayingWidget'
import { Home } from './pages/Home'
import { Discover } from './pages/Discover'
import { Favorites } from './pages/Favorites'
import { Playlists } from './pages/Playlists'
import { Downloads } from './pages/Downloads'
import { Recent } from './pages/Recent'
import { useUIStore } from './stores/uiStore'
import { usePlayerStore } from './stores/playerStore'
import { useLibraryStore } from './stores/libraryStore'
import { useAudioEngine } from './hooks/useAudioEngine'
import { useColorExtract } from './hooks/useColorExtract'

import { DesktopWidget } from './components/player/DesktopWidget'

const pageComponents = {
  home: Home,
  discover: Discover,
  recent: Recent,
  favorites: Favorites,
  playlists: Playlists,
  downloads: Downloads,
}

export default function App() {
  const { activeNav, isMiniPlayer, toggleMiniPlayer, isNowPlayingWidget, isWidgetMode } = useUIStore()
  const { setCurrentSong, setQueue, currentSong, isPlaying } = usePlayerStore()
  const { songs } = useLibraryStore()
  const { colors } = useColorExtract(currentSong?.cover)

  // Initialize audio engine
  const { analyserRef, seek } = useAudioEngine()

  // Load initial queue
  useEffect(() => {
    if (!currentSong && songs.length > 0) {
      setQueue(songs)
      setCurrentSong(songs[0])
    }
  }, [])

  // Sync theme to body class
  useEffect(() => {
    if (useUIStore.getState().theme === 'light') {
      document.body.classList.add('light-theme')
    } else {
      document.body.classList.remove('light-theme')
    }
    
    // Subscribe to theme changes
    const unsub = useUIStore.subscribe((state, prevState) => {
      if (state.theme !== prevState.theme) {
        if (state.theme === 'light') {
          document.body.classList.add('light-theme')
        } else {
          document.body.classList.remove('light-theme')
        }
      }
    })
    return unsub
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) return

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          usePlayerStore.getState().setIsPlaying(!usePlayerStore.getState().isPlaying)
          break
        case 'ArrowRight':
          if (e.shiftKey) usePlayerStore.getState().playNext()
          else seek(usePlayerStore.getState().progress + 5)
          break
        case 'ArrowLeft':
          if (e.shiftKey) usePlayerStore.getState().playPrev()
          else seek(Math.max(0, usePlayerStore.getState().progress - 5))
          break
        case 'ArrowUp':
          e.preventDefault()
          usePlayerStore.getState().setVolume(Math.min(1, usePlayerStore.getState().volume + 0.1))
          break
        case 'ArrowDown':
          e.preventDefault()
          usePlayerStore.getState().setVolume(Math.max(0, usePlayerStore.getState().volume - 0.1))
          break
        case 'KeyM':
          usePlayerStore.getState().toggleMute()
          break
        case 'KeyS':
          usePlayerStore.getState().toggleShuffle()
          break
        case 'KeyR':
          usePlayerStore.getState().toggleRepeat()
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [seek])

  // IF IN WIDGET MODE, render purely the widget
  if (isWidgetMode) {
    return <DesktopWidget />
  }

  const PageComponent = pageComponents[activeNav]

  // Dynamic album color palette for background
  const c0 = colors[0] || 'rgba(0,100,180,0.5)'
  const c1 = colors[1] || 'rgba(0,30,80,0.8)'
  const c2 = colors[2] || 'rgba(80,0,180,0.3)'

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden select-none"
      style={{
        background: 'var(--bg-app)',
        fontFamily: "'Inter', 'Noto Sans SC', system-ui, sans-serif",
        borderRadius: '16px',
        border: '1px solid var(--bar-border)'
      }}
    >
      {/* ── Cinematic ambient background ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
        {/* Deep base gradient */}
        <div
          className="absolute inset-0 ambient-gradient"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 20% 0%, ${c0.replace('rgba(', 'rgba(').replace(/,\s*[\d.]+\)/, ', 0.08)')} 0%, transparent 60%)`,
            transition: 'background 2.5s ease',
          }}
        />
        <div
          className="absolute inset-0 ambient-gradient"
          style={{
            background: `radial-gradient(ellipse 70% 70% at 85% 100%, ${c2.replace(/,\s*[\d.]+\)/, ', 0.08)')} 0%, transparent 55%)`,
            transition: 'background 2.5s ease',
          }}
        />

        {/* Animated blobs */}
        <motion.div
          className="ambient-blob"
          style={{
            width: 500, height: 500,
            top: -150, left: -100,
            opacity: 0.08,
            backgroundColor: c0,
          }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="ambient-blob"
          style={{
            width: 400, height: 400,
            top: '40%', right: -100,
            opacity: 0.06,
            backgroundColor: c2,
          }}
          animate={{ x: [0, -40, 0], y: [0, 30, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        />
        <motion.div
          className="ambient-blob"
          style={{
            width: 350, height: 350,
            bottom: -100, left: '35%',
            opacity: 0.05,
            backgroundColor: c1,
          }}
          animate={{ x: [0, 20, 0], y: [0, -30, 0], scale: [1, 0.92, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
        />

        {/* Noise texture overlay for depth */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundSize: '200px',
          }}
        />
      </div>

      {/* ── Main layout ── */}
      <div className="relative flex flex-1 overflow-hidden" style={{ zIndex: 1 }}>
        <Sidebar />

        <div className="flex flex-col flex-1 overflow-hidden">
          <TopBar />

          <div className="flex-1 relative overflow-hidden main-content" style={{ zIndex: 1 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNav}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.0, 0.0, 0.2, 1] }}
                className="absolute inset-0 overflow-hidden"
              >
                <PageComponent />
              </motion.div>
            </AnimatePresence>

            <QueuePanel />
          </div>

          <div style={{ display: isNowPlayingWidget ? 'none' : 'block' }}>
            <PlayerControls analyserRef={analyserRef} onSeek={seek} colors={colors} />
          </div>
        </div>
      </div>

      {/* Mini Player Overlay */}
      {isMiniPlayer && <MiniPlayer onClose={toggleMiniPlayer} />}

      {/* Desktop Widget */}
      <NowPlayingWidget />
    </div>
  )
}
