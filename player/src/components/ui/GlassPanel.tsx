import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface GlassPanelProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
  variant?: 'default' | 'elevated' | 'deep'
}

export function GlassPanel({
  children,
  className = '',
  hover = false,
  onClick,
  variant = 'default',
}: GlassPanelProps) {
  const variantClass = variant === 'elevated'
    ? 'glass-elevated'
    : variant === 'deep'
      ? 'glass-deep'
      : 'glass'

  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { scale: 1.005 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`relative overflow-hidden ${variantClass} ${hover ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Top-edge inset highlight (glass rim light) */}
      <div
        className="absolute inset-x-0 top-0 h-px pointer-events-none rounded-t-[inherit]"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 40%, rgba(255,255,255,0.06) 100%)' }}
      />
      {/* Top-left corner sheen */}
      <div
        className="absolute inset-0 pointer-events-none rounded-[inherit]"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 35%)' }}
      />
      {children}
    </motion.div>
  )
}
