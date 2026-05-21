import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Song } from '../data/mockSongs'

export type RepeatMode = 'off' | 'one' | 'all'

interface PlayerState {
  currentSong: Song | null
  queue: Song[]
  isPlaying: boolean
  progress: number      // seconds
  duration: number      // seconds
  volume: number        // 0-1
  isMuted: boolean
  repeat: RepeatMode
  shuffle: boolean
  isLoading: boolean
  crossfadeDuration: number
  recentlyPlayed: Song[]
  seekRequest: number | null

  // Actions
  setCurrentSong: (song: Song) => void
  setQueue: (songs: Song[]) => void
  addToQueue: (song: Song) => void
  setIsPlaying: (playing: boolean) => void
  setProgress: (progress: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  toggleRepeat: () => void
  toggleShuffle: () => void
  setIsLoading: (loading: boolean) => void
  playNext: () => void
  playPrev: () => void
  playFromQueue: (index: number) => void
  removeFromQueue: (songId: string) => void
  reorderQueue: (fromIndex: number, toIndex: number) => void
  setCrossfadeDuration: (seconds: number) => void
  addToRecentlyPlayed: (song: Song) => void
  setSeekRequest: (time: number | null) => void
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      queue: [],
      isPlaying: false,
      progress: 0,
      duration: 0,
      volume: 0.8,
      isMuted: false,
      repeat: 'off',
      shuffle: false,
      isLoading: false,
      crossfadeDuration: 2,
      recentlyPlayed: [],
      seekRequest: null,

      setCurrentSong: (song) => set({ currentSong: song, progress: 0, isLoading: true }),
      setQueue: (songs) => set({ queue: songs }),
      addToQueue: (song) => set((s) => ({ queue: [...s.queue, song] })),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      setProgress: (progress) => set({ progress }),
      setDuration: (duration) => set({ duration }),
      setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
      toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),
      setIsLoading: (loading) => set({ isLoading: loading }),

      toggleRepeat: () => set((s) => {
        const modes: RepeatMode[] = ['off', 'all', 'one']
        const idx = modes.indexOf(s.repeat)
        return { repeat: modes[(idx + 1) % modes.length] }
      }),

      toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

      playNext: () => {
        const { queue, currentSong, shuffle, repeat } = get()
        if (!queue.length || !currentSong) return
        const idx = queue.findIndex(s => s.id === currentSong.id)
        let nextIdx: number

        if (repeat === 'one') {
          nextIdx = idx
        } else if (shuffle) {
          nextIdx = Math.floor(Math.random() * queue.length)
        } else {
          nextIdx = (idx + 1) % queue.length
        }

        set({ currentSong: queue[nextIdx], progress: 0, isLoading: true, isPlaying: true })
      },

      playPrev: () => {
        const { queue, currentSong, progress } = get()
        if (!queue.length || !currentSong) return
        // If more than 3 seconds in, restart current song
        if (progress > 3) {
          set({ progress: 0 })
          return
        }
        const idx = queue.findIndex(s => s.id === currentSong.id)
        const prevIdx = (idx - 1 + queue.length) % queue.length
        set({ currentSong: queue[prevIdx], progress: 0, isLoading: true, isPlaying: true })
      },

      playFromQueue: (index) => {
        const { queue } = get()
        if (queue[index]) {
          set({ currentSong: queue[index], progress: 0, isLoading: true, isPlaying: true })
        }
      },

      removeFromQueue: (songId) => {
        const { queue, currentSong } = get()
        const newQueue = queue.filter(s => s.id !== songId)
        
        // If we're removing the currently playing song
        if (currentSong?.id === songId) {
          if (newQueue.length === 0) {
            set({ queue: newQueue, currentSong: null, isPlaying: false, progress: 0 })
          } else {
            // Find its index in the old queue to pick a logical next song
            const idx = queue.findIndex(s => s.id === songId)
            const nextSong = newQueue[Math.min(idx, newQueue.length - 1)]
            set({ queue: newQueue, currentSong: nextSong, progress: 0, isLoading: true })
          }
        } else {
          set({ queue: newQueue })
        }
      },

      reorderQueue: (fromIndex, toIndex) => {
        set((state) => {
          const newQueue = [...state.queue]
          const [movedItem] = newQueue.splice(fromIndex, 1)
          newQueue.splice(toIndex, 0, movedItem)
          return { queue: newQueue }
        })
      },

      setCrossfadeDuration: (seconds) => set({ crossfadeDuration: Math.max(0, Math.min(5, seconds)) }),

      addToRecentlyPlayed: (song) => set((s) => {
        const filtered = s.recentlyPlayed.filter(r => r.id !== song.id)
        return { recentlyPlayed: [song, ...filtered].slice(0, 50) }
      }),

      setSeekRequest: (time) => set({ seekRequest: time }),
    }),
    {
      name: 'player-storage',
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        repeat: state.repeat,
        shuffle: state.shuffle,
        queue: state.queue,
        currentSong: state.currentSong,
        crossfadeDuration: state.crossfadeDuration,
        recentlyPlayed: state.recentlyPlayed,
      }),
    }
  )
)
