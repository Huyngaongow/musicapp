import React from 'react'
import { motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'

interface IconButtonProps {
  children: React.ReactNode
  onClick?: () => void
  active?: boolean
  size?: 'sm' | 'md' | 'lg'
  glow?: boolean
  className?: string
  title?: string
  disabled?: boolean
}

export function IconButton({
  children,
  onClick,
  active = false,
  size = 'md',
  glow = false,
  className = '',
  title,
  disabled = false,
}: IconButtonProps) {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  }

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      title={title}
      whileHover={disabled ? {} : { scale: 1.12 }}
      whileTap={disabled ? {} : { scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
      className={`
        icon-btn ${sizeMap[size]}
        ${active ? 'active' : ''}
        ${disabled ? 'opacity-30 cursor-not-allowed pointer-events-none' : ''}
        ${className}
      `}
      style={active && glow ? { boxShadow: '0 0 12px rgba(0,212,255,0.5)' } : undefined}
    >
      {children}
    </motion.button>
  )
}

interface PlayButtonProps {
  isPlaying: boolean
  onClick?: () => void
  size?: 'md' | 'lg'
}

export function PlayButton({ isPlaying, onClick, size = 'lg' }: PlayButtonProps) {
  const dim = size === 'lg' ? 'w-14 h-14' : 'w-10 h-10'
  const iconSize = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 450, damping: 18 }}
      className={`play-btn ${dim} ${isPlaying ? 'is-playing' : ''}`}
    >
      {/* Inner glow ring when playing */}
      {isPlaying && (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(168,85,247,0.3))',
            filter: 'blur(4px)',
          }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <motion.div
        key={isPlaying ? 'pause' : 'play'}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        className="relative z-10"
      >
        {isPlaying ? (
          <svg viewBox="0 0 24 24" fill="white" className={iconSize}>
            <rect x="5" y="4" width="4" height="16" rx="1.5" />
            <rect x="15" y="4" width="4" height="16" rx="1.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="white" className={`${iconSize} ml-0.5`}>
            <path d="M7 4.5v15l12-7.5L7 4.5z" />
          </svg>
        )}
      </motion.div>
    </motion.button>
  )
}
