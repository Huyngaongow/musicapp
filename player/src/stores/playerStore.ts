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
    }),
    {
      name: 'player-storage',
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        repeat: state.repeat,
        shuffle: state.shuffle,
      }),
    }
  )
)
