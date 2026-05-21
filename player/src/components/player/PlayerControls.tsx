import { useCallback, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  SkipBack, SkipForward, Repeat, Repeat1, Shuffle,
  Volume2, VolumeX, Volume1, ListMusic, Heart, Maximize2, Loader2, AppWindow
} from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { useLibraryStore } from '../../stores/libraryStore'
import { useUIStore } from '../../stores/uiStore'
import { IconButton, PlayButton } from '../ui/Button'
import { formatTime } from '../../utils/formatTime'
import { Visualizer } from './Visualizer'
import React from 'react'
import { MarqueeText } from '../ui/MarqueeText'
interface PlayerControlsProps {
  analyserRef: React.RefObject<AnalyserNode | null>
  onSeek: (time: number) => void
  colors?: string[]
}

/* ── Scrubber with hover-reveal thumb ──────────────────────── */
function Scrubber({
  progress,
  duration,
  onSeek,
}: {
  progress: number
  duration: number
  onSeek: (t: number) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [hoverX, setHoverX] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const percent = duration > 0 ? (progress / duration) * 100 : 0
  const hoverPercent =
    hoverX !== null && trackRef.current
      ? Math.max(0, Math.min(100, (hoverX / trackRef.current.getBoundingClientRect().width) * 100))
      : null

  const seekFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current || !duration) return
      const rect = trackRef.current.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      onSeek(ratio * duration)
    },
    [duration, onSeek],
  )

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return
    const rect = trackRef.current.getBoundingClientRect()
    setHoverX(e.clientX - rect.left)
    if (dragging) seekFromClientX(e.clientX)
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setDragging(true)
    seekFromClientX(e.clientX)
  }

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragging(false)
      seekFromClientX(e.clientX)
    }
  }

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label="Seek"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      tabIndex={0}
      className="flex-1 progress-track group relative"
      style={{ cursor: 'pointer', userSelect: 'none' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { setHoverX(null); setDragging(false) }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* Ghost preview fill */}
      {hoverPercent !== null && (
        <div
          className="absolute inset-y-0 left-0 rounded-full pointer-events-none"
          style={{
            width: `${hoverPercent}%`,
            background: 'var(--bar-border)',
            transition: 'none',
          }}
        />
      )}

      {/* Real fill */}
      <div
        className="progress-fill"
        style={{ width: `${percent}%`, transition: dragging ? 'none' : undefined }}
      />

      {/* Scrub thumb */}
      <motion.div
        className="absolute top-1/2 pointer-events-none"
        style={{ left: `${percent}%`, x: '-50%', y: '-50%' }}
        initial={false}
        animate={{
          scale: hoverX !== null || dragging ? 1 : 0,
          opacity: hoverX !== null || dragging ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: '#fff',
            boxShadow: '0 0 6px rgba(0,212,255,0.5), 0 2px 4px rgba(0,0,0,0.4)',
          }}
        />
      </motion.div>
    </div>
  )
}

/* ── Volume pill ───────────────────────────────────────────── */
function VolumePill({
  volume,
  isMuted,
  onVolume,
  onToggleMute,
}: {
  volume: number
  isMuted: boolean
  onVolume: (v: number) => void
  onToggleMute: () => void
}) {
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const display = isMuted ? 0 : volume

  return (
    <div className="flex items-center gap-2 volume-container flex-shrink-0" style={{ width: 100 }}>
      <button
        onClick={onToggleMute}
        title={isMuted ? 'Unmute' : 'Mute'}
        className="flex-shrink-0 flex items-center justify-center rounded-full transition-colors"
        style={{ color: 'var(--icon-color)', width: 28, height: 28 }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-main)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--icon-color)'}
      >
        <VolumeIcon className="w-4 h-4" />
      </button>

      <input
        type="range"
        id="volumeSlider"
        min="0"
        max="1"
        step="0.01"
        value={display}
        onChange={(e) => onVolume(parseFloat(e.target.value))}
        className="flex-1 w-full min-w-0"
        aria-label={`Volume ${Math.round(display * 100)}%`}
        title={`Volume: ${Math.round(display * 100)}%`}
        style={{
          background: `linear-gradient(to right, var(--icon-active) 0%, rgba(168,85,247,0.9) ${display * 100}%, var(--bar-border) ${display * 100}%, var(--bar-border) 100%)`
        }}
      />
    </div>
  )
}

/* ── Main component ────────────────────────────────────────── */
export function PlayerControls({ analyserRef, onSeek, colors = [] }: PlayerControlsProps) {
  const {
    currentSong,
    isPlaying,
    progress,
    duration,
    volume,
    isMuted,
    repeat,
    shuffle,
    setIsPlaying,
    setVolume,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    playNext,
    playPrev,
    isLoading,
    crossfadeDuration,
  } = usePlayerStore()

  const { toggleFavorite, songs } = useLibraryStore()
  const { toggleQueue, isQueueOpen, isMiniPlayer, toggleMiniPlayer, isNowPlayingWidget, toggleNowPlayingWidget } = useUIStore()

  const liveCurrentSong = currentSong ? (songs.find(s => s.id === currentSong.id) || currentSong) : null
  const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat

  return (
    <div
      className="flex-shrink-0"
      style={{
        borderTop: '1px solid var(--bar-border)',
        background: 'var(--bg-bottombar)',
        backdropFilter: 'blur(48px)',
        WebkitBackdropFilter: 'blur(48px)',
      }}
    >
      {/* ── Visualizer strip ── */}
      <div className="h-16 px-6 relative overflow-hidden">
        <Visualizer analyserRef={analyserRef} className="absolute inset-0" colors={colors} />
        <div
          className="absolute inset-x-0 bottom-0 h-8 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent, var(--bg-bottombar))',
          }}
        />
      </div>

      <div className="px-6 pb-5 pt-1">
        {/* ── Progress row ── */}
        <div className="flex items-center gap-3 mb-4">
          <span
            className="tabular-nums text-right flex-shrink-0 select-none"
            style={{ color: 'var(--text-muted)', fontSize: '0.7rem', width: 34 }}
          >
            {formatTime(progress)}
          </span>

          <Scrubber progress={progress} duration={duration} onSeek={onSeek} />

          <span
            className="tabular-nums flex-shrink-0 select-none"
            style={{ color: 'var(--text-muted)', fontSize: '0.7rem', width: 34 }}
          >
            {formatTime(duration || currentSong?.duration || 0)}
          </span>
        </div>

        {/* ── Controls row ── */}
        <div className="flex items-center justify-between gap-4">

          {/* Left — Now playing info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <AnimatePresence mode="wait">
              {currentSong && (
                <motion.div
                  key={currentSong.id}
                  initial={{ opacity: 0, scale: 0.88, x: -8 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.88, x: -8 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="flex items-center gap-3 min-w-0"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={currentSong.cover}
                      alt={`${currentSong.title} cover`}
                      className="rounded-xl object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiIHN0cm9rZS13aWR0aD0iMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48bGluZSB4MT0iMiIgeTE9IjEyIiB4Mj0iMjIiIHkyPSIxMiIvPjxlbGxpcHNlIGN4PSIxMiIgY3k9IjEyIiByeD0iNCIgcnk9IjEwIi8+PC9zdmc+'
                      }}
                      style={{
                        width: 44,
                        height: 44,
                        boxShadow: '0 0 18px rgba(0,212,255,0.22), 0 4px 18px rgba(0,0,0,0.65)',
                      }}
                    />
                    {/* subtle spin ring when playing */}
                    {isPlaying && (
                      <motion.div
                        className="absolute inset-0 rounded-xl pointer-events-none"
                        style={{
                          border: '1.5px solid rgba(0,212,255,0.4)',
                          borderRadius: 12,
                        }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
                      />
                    )}
                  </div>

                  <div className="bottom-bar-left-content flex-1">
                    <div
                      className="bottom-bar-song-text"
                      style={{
                        letterSpacing: '-0.01em',
                      }}
                    >
                      <div className="font-semibold overflow-hidden w-full" style={{ color: 'var(--text-main)', maxWidth: 130 }}>
                        <MarqueeText text={currentSong.title} />
                      </div>
                      <span className="sub" style={{ color: 'var(--text-sub)' }}>
                        {currentSong.artist}
                      </span>
                    </div>
                  </div>

                  {/* Inline favourite toggle */}
                  <motion.button
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.82 }}
                    onClick={() => toggleFavorite(currentSong.id)}
                    title={liveCurrentSong?.isFavorite ? 'Unfavourite' : 'Favourite'}
                    className="flex-shrink-0 p-1"
                    style={{
                      color: liveCurrentSong?.isFavorite ? '#f87171' : 'var(--text-sub)',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      fill={liveCurrentSong?.isFavorite ? 'currentColor' : 'none'}
                    />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Centre — Transport */}
          <div className="flex items-center gap-1.5">
            <IconButton
              onClick={toggleShuffle}
              active={shuffle}
              glow
              size="sm"
              title="Shuffle"
            >
              <Shuffle className="w-4 h-4" />
            </IconButton>

            <IconButton onClick={playPrev} size="md" title="Previous">
              <SkipBack className="w-5 h-5" />
            </IconButton>

            <div className="relative">
              <PlayButton
                isPlaying={isPlaying}
                onClick={() => setIsPlaying(!isPlaying)}
                size="lg"
              />
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full pointer-events-none">
                  <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                </div>
              )}
            </div>

            <IconButton onClick={playNext} size="md" title="Next">
              <SkipForward className="w-5 h-5" />
            </IconButton>

            <IconButton
              onClick={toggleRepeat}
              active={repeat !== 'off'}
              glow
              size="sm"
              title={`Repeat: ${repeat}`}
            >
              <RepeatIcon className="w-4 h-4" />
            </IconButton>
          </div>

          {/* Right — Volume + Queue + Mini */}
          <div className="flex items-center gap-2.5 flex-1 justify-end">
            <AnimatePresence>
              {crossfadeDuration > 0 && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 mr-2"
                  title={`Crossfade active (${crossfadeDuration}s)`}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-[10px] font-bold text-cyan-400 select-none">CF</span>
                </motion.div>
              )}
            </AnimatePresence>

            <VolumePill
              volume={volume}
              isMuted={isMuted}
              onVolume={setVolume}
              onToggleMute={toggleMute}
            />

            <IconButton
              onClick={toggleQueue}
              active={isQueueOpen}
              size="sm"
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
            </IconButton>
            <IconButton
              onClick={() => {
                toggleMiniPlayer()
              }}
              active={isMiniPlayer}
              size="sm"
              title="Mini Player"
            >
              <Maximize2 className="w-4 h-4" />
            </IconButton>
            <IconButton
              onClick={() => toggleNowPlayingWidget()}
              active={isNowPlayingWidget}
              size="sm"
              title="Desktop Widget"
            >
              <AppWindow className="w-4 h-4" />
            </IconButton>
          </div>

        </div>
      </div>
    </div>
  )
}
