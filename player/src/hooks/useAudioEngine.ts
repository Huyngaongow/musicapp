import { useEffect, useRef, useCallback } from 'react'
import { usePlayerStore } from '../stores/playerStore'

export function useAudioEngine() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const {
    currentSong,
    isPlaying,
    volume,
    isMuted,
    repeat,
    crossfadeDuration,
    setIsPlaying,
    setProgress,
    setDuration,
    setIsLoading,
    playNext,
    addToRecentlyPlayed,
    seekRequest,
    setSeekRequest,
  } = usePlayerStore()

  const repeatRef = useRef(repeat)
  const playNextRef = useRef(playNext)
  const crossfadeRef = useRef(crossfadeDuration)

  useEffect(() => { repeatRef.current = repeat }, [repeat])
  useEffect(() => { playNextRef.current = playNext }, [playNext])
  useEffect(() => { crossfadeRef.current = crossfadeDuration }, [crossfadeDuration])

  // Initialize Web Audio API context
  const initAudioContext = useCallback(() => {
    if (!audioRef.current || audioContextRef.current) return
    try {
      const ctx = new AudioContext()
      audioContextRef.current = ctx
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.85 // Smoother bars
      analyserRef.current = analyser
      const gain = ctx.createGain()
      gainRef.current = gain
      const source = ctx.createMediaElementSource(audioRef.current)
      sourceRef.current = source
      source.connect(analyser)
      analyser.connect(gain)
      gain.connect(ctx.destination)
    } catch (err) {
      console.warn('Web Audio API not available:', err)
    }
  }, [])

  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio()
      audio.crossOrigin = 'anonymous'
      audio.preload = 'metadata'
      audioRef.current = audio
    }

    const audio = audioRef.current

    const handleTimeUpdate = () => {
      setProgress(audio.currentTime)
      // Check for early playNext if crossfading
      if (
        crossfadeRef.current > 0 &&
        audio.duration > 0 &&
        audio.currentTime >= audio.duration - crossfadeRef.current &&
        !audio.dataset.crossfading
      ) {
        audio.dataset.crossfading = 'true'
        if (repeatRef.current !== 'one') {
          playNextRef.current()
        }
      }
    }

    const handleDurationChange = () => {
      if (isFinite(audio.duration)) setDuration(audio.duration)
    }

    const handleCanPlay = () => setIsLoading(false)
    const handleWaiting = () => setIsLoading(true)
    const handlePlaying = () => {
      setIsLoading(false)
      setIsPlaying(true)
    }

    const handleEnded = () => {
      delete audio.dataset.crossfading
      if (repeatRef.current === 'one') {
        audio.currentTime = 0
        audio.play().catch(console.error)
      } else if (crossfadeRef.current === 0) {
        playNextRef.current()
      }
    }

    const handleError = (e: ErrorEvent) => {
      console.error('HTML5 Audio element error:', e)
      setIsLoading(false)
      // Error recovery: try next song after 2s
      setTimeout(() => {
        playNextRef.current()
      }, 2000)
    }

    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('durationchange', handleDurationChange)
    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('waiting', handleWaiting)
    audio.addEventListener('playing', handlePlaying)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError as any)

    return () => {
      audio.pause()
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('durationchange', handleDurationChange)
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('waiting', handleWaiting)
      audio.removeEventListener('playing', handlePlaying)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError as any)
    }
  }, [setIsPlaying, setProgress, setDuration, setIsLoading])

  // Continuous smooth progress ticker
  useEffect(() => {
    let animId: number
    const audio = audioRef.current
    const updateProgress = () => {
      if (audio && !audio.paused) {
        setProgress(audio.currentTime)
        animId = requestAnimationFrame(updateProgress)
      }
    }
    if (isPlaying) {
      animId = requestAnimationFrame(updateProgress)
    }
    return () => cancelAnimationFrame(animId)
  }, [isPlaying, setProgress])

  const lastLoadedSongId = useRef<string | null>(null)

  // Media Session & Recently Played
  useEffect(() => {
    if (currentSong && isPlaying) {
      addToRecentlyPlayed(currentSong)
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentSong.title,
          artist: currentSong.artist,
          album: currentSong.album,
          artwork: [{ src: currentSong.cover, sizes: '512x512', type: 'image/jpeg' }]
        })
      }
    }
  }, [currentSong, isPlaying, addToRecentlyPlayed])

  // Synchronize song changes and playing state
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (!currentSong) {
      audio.pause()
      audio.src = ''
      lastLoadedSongId.current = null
      setProgress(0)
      return
    }

    const targetSrc = currentSong.src || ''
    const isNewSong = currentSong.id !== lastLoadedSongId.current

    if (isNewSong) {
      setIsLoading(true)
      delete audio.dataset.crossfading
      audio.src = targetSrc
      lastLoadedSongId.current = currentSong.id
      audio.load()
      setProgress(0)
      setDuration(currentSong.duration || 0)
    }

    if (isPlaying) {
      if (!audioContextRef.current) initAudioContext()
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume()
      }
      
      if (audio.src) {
        // Crossfade fade-in logic
        if (isNewSong && crossfadeRef.current > 0 && gainRef.current) {
          gainRef.current.gain.setValueAtTime(0, audioContextRef.current!.currentTime)
          gainRef.current.gain.linearRampToValueAtTime(
            isMuted ? 0 : volume, 
            audioContextRef.current!.currentTime + crossfadeRef.current
          )
        }
        
        audio.play().catch(err => {
          console.error('Playback failed to start:', err)
          if (err.name !== 'AbortError') setIsPlaying(false)
        })
      }
    } else {
      audio.pause()
    }
  }, [currentSong?.id, currentSong?.src, currentSong?.duration, isPlaying, initAudioContext, setIsLoading, setDuration, setProgress, setIsPlaying, volume, isMuted])

  // Synchronize volume and mute states
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = isMuted ? 0 : volume
    if (gainRef.current && !audio.dataset.crossfading) {
      gainRef.current.gain.value = isMuted ? 0 : volume
    }
  }, [volume, isMuted])

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio) return
    const maxTime = audio.duration || currentSong?.duration || 0
    const targetTime = Math.max(0, Math.min(maxTime, time))
    audio.currentTime = targetTime
    setProgress(targetTime)
  }, [currentSong?.duration, setProgress])

  useEffect(() => {
    if (seekRequest !== null) {
      seek(seekRequest)
      setSeekRequest(null)
    }
  }, [seekRequest, seek, setSeekRequest])

  return { audioRef, analyserRef, seek }
}
