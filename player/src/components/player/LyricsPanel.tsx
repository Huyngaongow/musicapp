import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLyrics } from '../../hooks/useLyrics'
import { usePlayerStore } from '../../stores/playerStore'
import { Music2, Mic2 } from 'lucide-react'

export function LyricsPanel() {
  const { lyrics, currentIndex } = useLyrics()
  const { currentSong, isPlaying, setSeekRequest } = usePlayerStore()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentIndex >= 0 && containerRef.current) {
      const activeEl = containerRef.current.querySelector('.lyric-active')
      if (activeEl) {
        // Small timeout to prevent jitter on rapid updates
        const t = setTimeout(() => {
          activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 150)
        return () => clearTimeout(t)
      }
    }
  }, [currentIndex])

  if (!currentSong) return null

  return (
    <div className="flex flex-col h-full lyrics-panel" style={{ position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 px-1">
        <motion.div
          animate={isPlaying ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Music2 className="w-3.5 h-3.5" style={{ color: 'var(--icon-active)' }} />
        </motion.div>
        <span
          className="text-xs font-semibold uppercase tracking-widest column-title"
          style={{ letterSpacing: '0.12em' }}
        >
          Lyrics
        </span>
      </div>

      {/* Lyrics scroll area with fade masks */}
      <div
        ref={containerRef}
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
            className="flex flex-col items-center justify-center h-full gap-5 pb-10"
          >
            <div 
              className="relative flex items-center justify-center w-20 h-20 rounded-full"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ boxShadow: '0 0 40px rgba(0,212,255,0.15)' }}
              />
              <Mic2 className="w-8 h-8" style={{ color: 'var(--icon-color)' }} />
            </div>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '0.02em' }}>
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
                  onClick={() => setSeekRequest(line.time)}
                  whileHover={{ scale: isActive ? 1.04 : 0.98, color: 'rgba(255,255,255,0.8)' }}
                  animate={{
                    scale: isActive ? 1.05 : Math.max(0.92, 1 - distance * 0.02),
                    opacity: isActive ? 1 : isPast
                      ? Math.max(0.2, 0.55 - distance * 0.08)
                      : Math.max(0.25, 0.6 - distance * 0.06),
                    filter: isActive ? 'blur(0px)' : distance > 3 ? 'blur(0.5px)' : 'blur(0px)',
                  }}
                  transition={{ duration: 0.5, ease: [0.0, 0.0, 0.2, 1] }}
                  className={`cursor-pointer select-none group ${isActive ? 'lyric-active' : ''}`}
                >
                    <motion.p
                    className="py-2 px-3 rounded-xl leading-relaxed lyrics-line"
                    style={{
                      fontSize: isActive ? '1.05rem' : '0.875rem',
                      fontWeight: isActive ? 700 : 400,
                      color: isActive ? 'var(--text-main)' : 'var(--text-sub)',
                      transition: 'font-size 0.3s ease, color 0.3s ease',
                      ...(isActive ? {
                        textShadow: '0 0 25px rgba(0,212,255,0.8), 0 0 45px rgba(0,212,255,0.4)',
                        background: 'rgba(0,212,255,0.08)',
                        borderLeft: '3px solid rgba(0,212,255,0.9)',
                        paddingLeft: '14px',
                        boxShadow: 'inset 0 0 30px rgba(0,212,255,0.06)',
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
