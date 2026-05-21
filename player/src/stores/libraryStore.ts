import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockSongs, type Song } from '../data/mockSongs'
import { mockPlaylists, type Playlist } from '../data/mockPlaylists'

interface LibraryState {
  songs: Song[]
  playlists: Playlist[]
  searchQuery: string
  isSearching: boolean
  searchResults: Song[]

  // Computed
  favorites: () => Song[]
  filteredSongs: () => Song[]

  // Actions
  addSongs: (songs: Song[]) => void
  removeSong: (id: string) => void
  toggleFavorite: (id: string) => void
  addPlaylist: (name: string) => void
  renamePlaylist: (id: string, newName: string) => void
  removePlaylist: (id: string) => void
  updatePlaylistCover: (id: string, coverUrl: string) => void
  addToPlaylist: (playlistId: string, songId: string) => void
  removeFromPlaylist: (playlistId: string, songId: string) => void
  removeSongFromAllPlaylists: (songId: string) => void
  setSearchQuery: (q: string) => void
  searchOnline: (q: string) => Promise<void>
  clearSearchResults: () => void
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      songs: mockSongs,
      playlists: mockPlaylists,
      searchQuery: '',
      isSearching: false,
      searchResults: [],

      favorites: () => get().songs.filter(s => s.isFavorite),

      filteredSongs: () => {
        const q = get().searchQuery.toLowerCase()
        if (!q) return get().songs
        return get().songs.filter(s =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q) ||
          s.genre.toLowerCase().includes(q)
        )
      },

      addSongs: (newSongs) => set((s) => ({
        songs: [
          ...s.songs,
          ...newSongs.filter(ns => !s.songs.find(es => es.id === ns.id)),
        ],
      })),

      removeSong: (id) => {
        set((s) => ({
          songs: s.songs.filter(song => song.id !== id),
        }))
        get().removeSongFromAllPlaylists(id)
      },

      toggleFavorite: (id) => set((s) => ({
        songs: s.songs.map(song =>
          song.id === id ? { ...song, isFavorite: !song.isFavorite } : song
        ),
      })),

      addPlaylist: (name) => set((s) => ({
        playlists: [
          ...s.playlists,
          {
            id: `pl_${Date.now()}`,
            name,
            cover: `https://picsum.photos/seed/${Date.now()}/300/300`,
            songIds: [],
            createdAt: Date.now(),
          },
        ],
      })),

      renamePlaylist: (id, newName) => set((s) => ({
        playlists: s.playlists.map(p => p.id === id ? { ...p, name: newName } : p)
      })),

      updatePlaylistCover: (id, coverUrl) => set((s) => ({
        playlists: s.playlists.map(p => p.id === id ? { ...p, cover: coverUrl } : p)
      })),

      removePlaylist: (id) => set((s) => ({
        playlists: s.playlists.filter(p => p.id !== id),
      })),

      addToPlaylist: (playlistId, songId) => set((s) => ({
        playlists: s.playlists.map(p =>
          p.id === playlistId && !p.songIds.includes(songId)
            ? { ...p, songIds: [...p.songIds, songId] }
            : p
        ),
      })),

      removeFromPlaylist: (playlistId, songId) => set((s) => ({
        playlists: s.playlists.map(p =>
          p.id === playlistId
            ? { ...p, songIds: p.songIds.filter(id => id !== songId) }
            : p
        ),
      })),

      removeSongFromAllPlaylists: (songId) => set((s) => ({
        playlists: s.playlists.map(p => ({
          ...p,
          songIds: p.songIds.filter(id => id !== songId)
        }))
      })),

      setSearchQuery: (q) => set({ searchQuery: q }),

      searchOnline: async (q) => {
        if (!q.trim()) {
          set({ searchResults: [], isSearching: false })
          return
        }
        set({ isSearching: true })
        try {
          const res = await fetch(`http://localhost:3001/api/search?q=${encodeURIComponent(q)}`)
          const data = await res.json()
          set({ searchResults: data, isSearching: false })
        } catch (e) {
          console.error('Online search failed:', e)
          set({ isSearching: false })
        }
      },

      clearSearchResults: () => set({ searchResults: [] }),
    }),
    {
      name: 'library-storage',
      partialize: (state) => ({
        songs: state.songs.map(s => ({
          ...s,
          src: s.src,
          isFavorite: s.isFavorite,
        })),
        playlists: state.playlists,
      }),
      merge: (persistedState: any, currentState) => {
        const pSongs = persistedState.songs || []
        const mergedSongs = [...currentState.songs]
        
        pSongs.forEach((ps: any) => {
          const existingIdx = mergedSongs.findIndex(s => s.id === ps.id)
          if (existingIdx >= 0) {
            mergedSongs[existingIdx].isFavorite = ps.isFavorite
          } else {
            mergedSongs.push(ps)
          }
        })

        return {
          ...currentState,
          ...persistedState,
          songs: mergedSongs,
        }
      },
    }
  )
)
