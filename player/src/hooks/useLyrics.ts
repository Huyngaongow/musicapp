import { useState, useEffect, useRef } from 'react'
import { parseLrc, getCurrentLyricIndex, type LrcLine } from '../utils/lrcParser'
import { usePlayerStore } from '../stores/playerStore'

export function useLyrics() {
  const { currentSong, progress } = usePlayerStore()
  const [lyrics, setLyrics] = useState<LrcLine[]>([])
  const [currentIndex, setCurrentIndex] = useState(-1)
  const activeRef = useRef<HTMLDivElement>(null)

  // Parse lyrics when song changes
  useEffect(() => {
    if (!currentSong) {
      setLyrics([])
      setCurrentIndex(-1)
      return
    }

    // Check for inline LRC
    if (currentSong.lrc) {
      const parsed = parseLrc(currentSong.lrc)
      setLyrics(parsed)
      return
    }

    // Check for online lyrics
    if (currentSong.isOnline) {
      fetch(`http://localhost:3001/api/lyrics?track=${encodeURIComponent(currentSong.title)}&artist=${encodeURIComponent(currentSong.artist)}`)
        .then(res => res.json())
        .then(data => {
          if (data) {
            setLyrics(parseLrc(data))
          } else {
            setLyrics([])
          }
        })
        .catch(() => setLyrics([]))
      return
    }

    // Try to load from file system via IPC
    if (currentSong.src && window.electronAPI) {
      window.electronAPI.readLrcFile(currentSong.src).then(content => {
        if (content) {
          setLyrics(parseLrc(content))
        } else {
          setLyrics([])
        }
      }).catch(() => setLyrics([]))
    } else {
      setLyrics([])
    }
  }, [currentSong?.id])

  // Update current lyric index based on playback progress
  useEffect(() => {
    if (lyrics.length === 0) return
    const idx = getCurrentLyricIndex(lyrics, progress)
    setCurrentIndex(idx)
  }, [progress, lyrics])

  // Auto-scroll to active lyric (throttled)
  useEffect(() => {
    if (activeRef.current) {
      // Small timeout to prevent jitter on rapid updates
      const t = setTimeout(() => {
        activeRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      }, 150)
      return () => clearTimeout(t)
    }
  }, [currentIndex])

  return { lyrics, currentIndex, activeRef }
}
