import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLyrics } from '../../hooks/useLyrics'
import { usePlayerStore } from '../../stores/playerStore'
import { Music2 } from 'lucide-react'

export function LyricsPanel() {
  const { lyrics, currentIndex, activeRef } = useLyrics()
  const { currentSong, isPlaying } = usePlayerStore()

  if (!currentSong) return null

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 px-1">
        <motion.div
          animate={isPlaying ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Music2 className="w-3.5 h-3.5" style={{ color: '#00d4ff' }} />
        </motion.div>
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: 'rgba(255,255,255,0.35)', letterSpacing: '0.12em' }}
        >
          Lyrics
        </span>
      </div>

      {/* Lyrics scroll area with fade masks */}
      <div
        className="flex-1 overflow-y-auto scrollbar-hide"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%)',
        }}
      >
        {lyrics.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full gap-4"
          >
            {/* Animated waveform placeholder */}
            <div className="flex items-end gap-1.5 h-12">
              {[0.4, 0.7, 1, 0.8, 0.5, 0.9, 0.6, 1, 0.7, 0.4].map((h, i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.12)' }}
                  animate={{ scaleY: isPlaying ? [h * 0.5, h, h * 0.5] : h * 0.3 }}
                  transition={{ duration: 0.8 + i * 0.07, repeat: Infinity, ease: 'easeInOut', delay: i * 0.06 }}
                  initial={{ height: 24 }}
                />
              ))}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}>
              No lyrics available
            </p>
          </motion.div>
        ) : (
          <div className="space-y-0.5 py-8">
            {lyrics.map((line, index) => {
              const isActive = index === currentIndex
              const isPast = index < currentIndex
              const distance = Math.abs(index - currentIndex)

              return (
                <motion.div
                  key={`${currentSong.id}-${index}`}
                  ref={isActive ? (activeRef as React.RefObject<HTMLDivElement>) : null}
                  animate={{
                    scale: isActive ? 1.04 : Math.max(0.92, 1 - distance * 0.02),
                    opacity: isActive ? 1 : isPast
                      ? Math.max(0.2, 0.55 - distance * 0.08)
                      : Math.max(0.25, 0.6 - distance * 0.06),
                    filter: isActive ? 'blur(0px)' : distance > 3 ? 'blur(0.5px)' : 'blur(0px)',
                  }}
                  transition={{ duration: 0.5, ease: [0.0, 0.0, 0.2, 1] }}
                  className="cursor-default select-none"
                >
                  <motion.p
                    className="py-2 px-3 rounded-xl leading-relaxed"
                    style={{
                      fontSize: isActive ? '1rem' : '0.875rem',
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.45)',
                      transition: 'font-size 0.3s ease, color 0.3s ease',
                      ...(isActive ? {
                        textShadow: '0 0 20px rgba(0,212,255,0.5), 0 0 40px rgba(0,212,255,0.2)',
                        background: 'rgba(0,212,255,0.05)',
                        borderLeft: '2px solid rgba(0,212,255,0.7)',
                        paddingLeft: '14px',
                        boxShadow: 'inset 0 0 20px rgba(0,212,255,0.03)',
                      } : {}),
                    }}
                  >
                    {line.text}
                  </motion.p>
                </motion.div>
              )
            })}
            <div className="h-32" />
          </div>
        )}
      </div>
    </div>
  )
}
