import {
  Play, Pause, SkipForward, SkipBack, Heart, MoreHorizontal, Maximize2, MessageSquare, Search
} from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { useUIStore } from '../../stores/uiStore'
import { useLyrics } from '../../hooks/useLyrics'
import { formatTime } from '../../utils/formatTime'
import React, { useState, useEffect, useRef } from 'react'
import { MarqueeText } from '../ui/MarqueeText'
export function DesktopWidget() {
  const { currentSong, isPlaying, setIsPlaying, playNext, playPrev, progress, duration } = usePlayerStore()
  const { toggleFavorite } = useLibraryStore()
  const { theme, toggleWidgetMode } = useUIStore()
  const { lyrics, currentIndex } = useLyrics()

  const [lyricOffset, setLyricOffset] = useState(0)
  const lyricsContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentIndex >= 0 && lyricsContainerRef.current) {
      const activeEl = lyricsContainerRef.current.querySelector('.widget-lyric-active') as HTMLElement
      if (activeEl) {
        setLyricOffset(activeEl.offsetTop + activeEl.offsetHeight / 2)
      }
    }
  }, [currentIndex, lyrics])

  const isLight = theme === 'light'
  const percent = duration > 0 ? (progress / duration) * 100 : 0

  if (!currentSong) return null

  return (
    <div className={`w-full h-full flex overflow-hidden ${isLight ? 'light-theme' : ''}`} style={{ background: 'transparent' }}>
      <div
        className="w-full h-full relative group"
        style={{
          background: isLight ? 'rgba(242,242,247,0.85)' : 'rgba(15,20,35,0.85)',
          backdropFilter: 'blur(40px)',
          WebkitBackdropFilter: 'blur(40px)',
          WebkitAppRegion: 'drag',
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid var(--bar-border)',
          '--widget-text-primary': isLight ? 'var(--text-main)' : 'var(--text-primary)',
          '--widget-text-secondary': isLight ? 'var(--text-sub)' : 'var(--text-secondary)',
        } as React.CSSProperties}
      >
        {/* Blurred album art ambient background */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `url(${currentSong.cover})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: isLight ? 'blur(60px) saturate(1.2) brightness(1.1)' : 'blur(60px) saturate(1.4) brightness(0.45)',
            transform: 'scale(1.2)',
            transition: 'filter 0.3s ease',
          }}
        />
        <div className="absolute inset-0 z-0 pointer-events-none" style={{ background: isLight ? 'linear-gradient(to right, rgba(255,255,255,0.6), rgba(255,255,255,0.2))' : 'linear-gradient(to right, rgba(0,0,0,0.4), rgba(0,0,0,0.1))', transition: 'background 0.3s ease' }} />

        {/* Window Controls — top right, show on hover */}
        <div
          className="absolute top-4 right-4 z-50 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ WebkitAppRegion: 'no-drag', color: 'var(--widget-text-primary)' } as React.CSSProperties}
        >
          <button
            onClick={toggleWidgetMode}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer border-none backdrop-blur-md"
            style={{ background: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.2)', color: 'inherit' }}
            onMouseEnter={e => e.currentTarget.style.background = isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.2)'}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => (window as any).electronAPI?.close()}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer border-none backdrop-blur-md"
            style={{ background: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.2)', color: 'inherit' }}
            onMouseEnter={e => {
              e.currentTarget.style.background = isLight ? 'rgba(255,0,0,0.1)' : 'rgba(255,255,255,0.2)'
              e.currentTarget.style.color = '#ef4444'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.2)'
              e.currentTarget.style.color = 'inherit'
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ═══════════════════════════════════════════════
            MAIN LAYOUT
            Left Column (164px fixed): Cover art, info, progress, controls
            Right Column (fill): Small header, lyrics, bottom icons
        ═══════════════════════════════════════════════ */}
        <div
          className="relative z-10 w-full h-full flex"
          style={{ padding: '12px 20px 12px 16px', gap: '24px' }}
        >

          {/* ── LEFT COLUMN ── */}
          <div
            className="flex flex-col h-full"
            style={{ width: '140px', flexShrink: 0 } as React.CSSProperties}
          >
            {/* 1. Cover Art (140x140) */}
            <div
              style={{
                width: '140px',
                height: '140px',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: isLight ? '0 12px 36px rgba(0,0,0,0.2)' : '0 12px 36px rgba(0,0,0,0.6)',
                flexShrink: 0,
              }}
            >
              <img
                src={currentSong.cover}
                alt="cover"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* 2. Title + Artist + Actions */}
            <div className="flex items-center justify-between" style={{ marginTop: '8px', flexShrink: 0 }}>
              <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--widget-text-primary)', lineHeight: 1.2, width: '100%' }}>
                  <MarqueeText text={currentSong.title} />
                </div>
                <p className="truncate" style={{ fontSize: '11px', color: 'var(--widget-text-secondary)', marginTop: '2px' }}>
                  {currentSong.artist}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 relative z-50" style={{ marginLeft: '10px', WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
                <button
                  onClick={() => toggleFavorite(currentSong.id)}
                  className="bg-transparent border-none cursor-pointer p-0 transition-all hover:scale-110"
                  style={{ color: useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite ? '#f87171' : 'var(--widget-text-secondary)' }}
                >
                  <Heart className="w-[14px] h-[14px]" fill={useLibraryStore.getState().songs.find(s => s.id === currentSong.id)?.isFavorite ? 'currentColor' : 'none'} />
                </button>
                <button className="bg-transparent border-none cursor-pointer p-0 transition-all hover:scale-110" style={{ color: 'var(--widget-text-secondary)' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--widget-text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--widget-text-secondary)'}>
                  <MoreHorizontal className="w-[14px] h-[14px]" />
                </button>
              </div>
            </div>

            {/* Spacer to push progress/controls to bottom */}
            <div className="flex-1" />

            {/* 3. Progress bar */}
            <div 
              className="relative z-50" 
              style={{ marginBottom: '12px', flexShrink: 0, WebkitAppRegion: 'no-drag' } as React.CSSProperties}
            >
              <div
                onMouseDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
                  usePlayerStore.getState().setSeekRequest(pct * duration)
                }}
                style={{
                  paddingTop: '10px', // expand click area
                  paddingBottom: '10px',
                  marginTop: '-10px',
                  cursor: 'pointer',
                }}
              >
                <div
                  className="progress-track"
                  style={{
                    height: '4px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
              <div className="flex justify-between" style={{ marginTop: '4px', fontSize: '9px', color: 'var(--widget-text-secondary)', fontWeight: 500 }}>
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* 4. Controls */}
            <div className="flex items-center justify-center w-full gap-5 relative z-50" style={{ flexShrink: 0, WebkitAppRegion: 'no-drag', color: 'var(--widget-text-primary)' } as React.CSSProperties}>
              <button
                onClick={playPrev}
                className="bg-transparent border-none cursor-pointer p-0 transition-all opacity-70 hover:opacity-100 hover:scale-110 text-inherit"
              >
                <SkipBack style={{ width: 20, height: 20, fill: 'currentColor' }} />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-transparent border-none cursor-pointer p-0 transition-all opacity-95 hover:opacity-100 hover:scale-110 flex items-center justify-center text-inherit"
              >
                {isPlaying
                  ? <Pause style={{ width: 26, height: 26, fill: 'currentColor' }} />
                  : <Play style={{ width: 26, height: 26, fill: 'currentColor', marginLeft: '3px' }} />
                }
              </button>
              <button
                onClick={playNext}
                className="bg-transparent border-none cursor-pointer p-0 transition-all opacity-70 hover:opacity-100 hover:scale-110 text-inherit"
              >
                <SkipForward style={{ width: 20, height: 20, fill: 'currentColor' }} />
              </button>
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div
            className="flex flex-col flex-1 min-w-0 relative"
            style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          >
            {/* Header (Top small muted) */}
            <p style={{ fontSize: '12px', color: 'var(--widget-text-secondary)', marginBottom: '8px', lineHeight: 1, flexShrink: 0, fontWeight: 600 }}>
              {currentSong.title} - {currentSong.artist}
            </p>

            {/* Lyrics Area */}
            <div
              className="flex-1 overflow-hidden relative flex"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
                minHeight: 0,
              }}
            >
              {lyrics.length > 0 ? (
                <div
                  ref={lyricsContainerRef}
                  style={{
                    position: 'absolute',
                    top: '40%',
                    left: 0,
                    right: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                    willChange: 'transform',
                    transition: 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
                    transform: `translateY(-${lyricOffset}px)`,
                  }}
                >
                  {lyrics.map((line, i) => {
                    const isActive = i === currentIndex
                    const distance = Math.abs(i - currentIndex)
                    
                    let opacity = 0
                    let filter = 'blur(1px)'
                    let scale = 0.95
                    
                    if (distance <= 4) {
                      if (isActive) {
                        opacity = 0.95
                        filter = 'none'
                        scale = 1.04
                      } else if (distance === 1) {
                        opacity = 0.55
                        filter = 'blur(0.4px)'
                        scale = 0.98
                      } else if (distance === 2) {
                        opacity = 0.3
                        filter = 'blur(0.8px)'
                        scale = 0.96
                      } else {
                        opacity = Math.max(0.12, 0.2 - distance * 0.02)
                      }
                    }

                    return (
                      <div
                        key={i}
                        className={isActive ? 'widget-lyric-active' : ''}
                        style={{
                          fontSize: isActive ? '24px' : '18px',
                          fontWeight: isActive ? 700 : 500,
                          color: 'var(--widget-text-primary)',
                          opacity: opacity,
                          filter: filter,
                          transform: `scale(${scale})`,
                          transformOrigin: 'left center',
                          textShadow: isActive ? (isLight ? '0 0 16px rgba(0,0,0,0.1)' : '0 0 20px rgba(255,255,255,0.15), 0 0 40px rgba(255,255,255,0.05)') : 'none',
                          lineHeight: 1.4,
                          transition: 'all 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
                        }}
                      >
                        {line.text}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center w-full h-full" style={{ color: 'var(--widget-text-secondary)', fontSize: '16px' }}>
                  Không có lời bài hát
                </div>
              )}
            </div>

            {/* Bottom-right Actions */}
            <div className="absolute bottom-0 right-0 flex items-center gap-2" style={{ color: 'var(--widget-text-secondary)' }}>
              <button
                className="bg-transparent border-none cursor-pointer p-2 rounded-full transition-all relative text-inherit hover:scale-110"
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--widget-text-primary)'; e.currentTarget.style.background = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'inherit'; e.currentTarget.style.background = 'transparent' }}
              >
                <MessageSquare style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: '7.5px', fontWeight: 800, position: 'absolute', right: '6px', bottom: '6px', lineHeight: 1 }}>A</span>
              </button>
              <button
                className="bg-transparent border-none cursor-pointer p-2 rounded-full transition-all text-inherit hover:scale-110"
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--widget-text-primary)'; e.currentTarget.style.background = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)' }}
                onMouseLeave={e => { e.currentTarget.style.color = 'inherit'; e.currentTarget.style.background = 'transparent' }}
              >
                <Search style={{ width: 18, height: 18 }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}