import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Sun, Moon, Minus, Square, X, PanelLeft } from 'lucide-react'
import { SearchBar } from '../ui/SearchBar'
import { useUIStore } from '../../stores/uiStore'
import React from 'react'

export function TopBar() {
  const { theme, toggleTheme, toggleSidebar } = useUIStore()

  const handleMinimize = () => window.electronAPI?.minimize()
  const handleMaximize = () => window.electronAPI?.maximize()
  const handleClose = () => window.electronAPI?.close()

  return (
    <div
      className="flex items-center gap-3 px-4 py-2.5 flex-shrink-0"
      style={{
        zIndex: 50,
        WebkitAppRegion: 'drag',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(4,8,20,0.5)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
      } as React.CSSProperties}
    >
      {/* Sidebar toggle */}
      <motion.button
        whileHover={{ scale: 1.12, color: 'rgba(255,255,255,0.8)' }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleSidebar}
        className="flex-shrink-0"
        style={{
          WebkitAppRegion: 'no-drag',
          color: 'rgba(255,255,255,0.35)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 6,
          borderRadius: 8,
        } as React.CSSProperties}
        title="Toggle Sidebar"
      >
        <PanelLeft className="w-4 h-4" />
      </motion.button>

      {/* Back / Forward */}
      <div
        className="flex items-center gap-0.5"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        {[ChevronLeft, ChevronRight].map((Icon, i) => (
          <motion.button
            key={i}
            whileHover={{ scale: 1.12, backgroundColor: 'rgba(255,255,255,0.07)' }}
            whileTap={{ scale: 0.88 }}
            className="flex items-center justify-center rounded-full"
            style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.3)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <Icon className="w-4 h-4" />
          </motion.button>
        ))}
      </div>

      {/* Search Bar — centered */}
      <div
        className="flex-1 flex justify-center"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <SearchBar />
      </div>

      {/* Right controls */}
      <div
        className="flex items-center gap-2"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        {/* Theme toggle */}
        <motion.button
          whileHover={{ scale: 1.15, rotate: 15 }}
          whileTap={{ scale: 0.88 }}
          onClick={toggleTheme}
          className="flex items-center justify-center rounded-full"
          style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.35)', background: 'none', border: 'none', cursor: 'pointer' }}
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </motion.button>

        {/* User Avatar */}
        <div className="relative">
          <motion.div
            whileHover={{ scale: 1.08 }}
            className="rounded-full overflow-hidden cursor-pointer"
            style={{
              width: 28, height: 28,
              boxShadow: '0 0 0 1.5px rgba(255,255,255,0.15), 0 0 12px rgba(0,0,0,0.4)',
              transition: 'box-shadow 0.2s',
            }}
            title="Profile"
          >
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=music"
              alt="User"
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div
            className="absolute -bottom-0.5 -right-0.5 rounded-full"
            style={{
              width: 9, height: 9,
              background: '#4ade80',
              boxShadow: '0 0 0 2px rgba(4,8,20,0.9)',
            }}
          />
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.08)', marginLeft: 2, marginRight: 2 }} />

        {/* Window Controls — macOS style */}
        <div className="flex items-center gap-1.5">
          <WinButton onClick={handleMinimize} color="#fbbf24" title="Minimize">
            <Minus className="w-2 h-2" />
          </WinButton>
          <WinButton onClick={handleMaximize} color="#34d399" title="Maximize">
            <Square className="w-1.5 h-1.5" />
          </WinButton>
          <WinButton onClick={handleClose} color="#f87171" title="Close">
            <X className="w-2 h-2" />
          </WinButton>
        </div>
      </div>
    </div>
  )
}

function WinButton({
  onClick,
  color,
  title,
  children,
}: {
  onClick?: () => void
  color: string
  title: string
  children: React.ReactNode
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.85 }}
      onClick={onClick}
      title={title}
      className="flex items-center justify-center group"
      style={{
        width: 13, height: 13,
        borderRadius: '50%',
        background: color,
        opacity: 0.8,
        border: 'none',
        cursor: 'pointer',
        transition: 'opacity 0.15s',
        boxShadow: `0 0 6px ${color}66`,
      }}
      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
      onMouseLeave={e => (e.currentTarget.style.opacity = '0.8')}
    >
      <span className="opacity-0 group-hover:opacity-100 transition-opacity text-black/70" style={{ fontSize: 7 }}>
        {children}
      </span>
    </motion.button>
  )
}
