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
    setIsPlaying,
    setProgress,
    setDuration,
    setIsLoading,
    playNext,
  } = usePlayerStore()

  // Keep references to state/callbacks that event listeners need
  // to avoid re-registering event listeners when they change
  const repeatRef = useRef(repeat)
  const playNextRef = useRef(playNext)

  useEffect(() => {
    repeatRef.current = repeat
  }, [repeat])

  useEffect(() => {
    playNextRef.current = playNext
  }, [playNext])

  // Initialize Web Audio API context
  const initAudioContext = useCallback(() => {
    if (!audioRef.current || audioContextRef.current) return

    try {
      const ctx = new AudioContext()
      audioContextRef.current = ctx

      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.8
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

  // Initialize Audio element and set up event listeners exactly once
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
    }

    const handleDurationChange = () => {
      if (isFinite(audio.duration)) {
        setDuration(audio.duration)
      }
    }

    const handleCanPlay = () => {
      setIsLoading(false)
    }

    const handleWaiting = () => {
      setIsLoading(true)
    }

    const handlePlaying = () => {
      setIsLoading(false)
      setIsPlaying(true)
    }

    const handleEnded = () => {
      if (repeatRef.current === 'one') {
        audio.currentTime = 0
        audio.play().catch(err => console.error('Audio replay failed:', err))
      } else {
        playNextRef.current()
      }
    }

    const handleError = (e: ErrorEvent) => {
      console.error('HTML5 Audio element error:', e)
      setIsLoading(false)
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

  // Continuous smooth progress ticker using requestAnimationFrame when playing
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

    return () => {
      cancelAnimationFrame(animId)
    }
  }, [isPlaying, setProgress])

  const lastLoadedSongId = useRef<string | null>(null)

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
      audio.src = targetSrc
      lastLoadedSongId.current = currentSong.id
      audio.load()

      // Prefill progress and duration
      setProgress(0)
      setDuration(currentSong.duration || 0)
    }

    if (isPlaying) {
      // Connect to Web Audio API on first user play action
      if (!audioContextRef.current) {
        initAudioContext()
      }
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume()
      }

      if (audio.src) {
        audio.play().catch(err => {
          console.error('Playback failed to start:', err)
          // Don't auto-pause if it's just an AbortError from rapid track switching
          if (err.name !== 'AbortError') {
            setIsPlaying(false)
          }
        })
      }
    } else {
      audio.pause()
    }
  }, [currentSong?.id, currentSong?.src, currentSong?.duration, isPlaying, initAudioContext, setIsLoading, setDuration, setProgress, setIsPlaying])

  // Synchronize volume and mute states
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = isMuted ? 0 : volume
    if (gainRef.current) {
      gainRef.current.gain.value = isMuted ? 0 : volume
    }
  }, [volume, isMuted])

  // Seek handler
  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio) return

    const maxTime = audio.duration || currentSong?.duration || 0
    const targetTime = Math.max(0, Math.min(maxTime, time))

    audio.currentTime = targetTime
    setProgress(targetTime)
  }, [currentSong?.duration, setProgress])

  return {
    audioRef,
    analyserRef,
    seek,
  }
}
