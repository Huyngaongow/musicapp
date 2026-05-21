import { useState, useEffect, useRef } from 'react'
import { parseLrc, getCurrentLyricIndex, type LrcLine } from '../utils/lrcParser'
import { usePlayerStore } from '../stores/playerStore'

const cleanString = (str: string) => {
  if (!str) return ''
  return str
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/ft\..*/i, '')
    .replace(/feat\..*/i, '')
    .replace(/\|.*/, '')
    .trim()
}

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

    const fetchFromLRCLib = async () => {
      try {
        const cleanTitle = cleanString(currentSong.title)
        const cleanArtist = cleanString(currentSong.artist)

        const getRes = await fetch(`https://lrclib.net/api/get?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(cleanArtist)}`)
        if (getRes.ok) {
          const data = await getRes.json()
          if (data && data.syncedLyrics) {
            setLyrics(parseLrc(data.syncedLyrics))
            return
          }
        }
        
        // Fallback to search if exact match fails
        const query = `${cleanTitle} ${cleanArtist}`.trim()
        const searchRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`)
        if (searchRes.ok) {
          const dataList = await searchRes.json()
          if (Array.isArray(dataList)) {
            const match = dataList.find(d => d.syncedLyrics)
            if (match) {
              setLyrics(parseLrc(match.syncedLyrics))
              return
            }
          }
        }
        
        setLyrics([])
      } catch (e) {
        setLyrics([])
      }
    }

    // Try to load from file system via IPC if local file
    if (currentSong.src && window.electronAPI && !currentSong.isOnline) {
      window.electronAPI.readLrcFile(currentSong.src).then(content => {
        if (content) {
          setLyrics(parseLrc(content))
        } else {
          fetchFromLRCLib()
        }
      }).catch(() => fetchFromLRCLib())
    } else {
      // If it's an online song, fetch from LRCLIB directly
      fetchFromLRCLib()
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
