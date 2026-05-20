import { mockSongs } from './mockSongs'

export interface Playlist {
  id: string
  name: string
  cover: string
  songIds: string[]
  createdAt: number
}

export const mockPlaylists: Playlist[] = [
  {
    id: 'pl1',
    name: 'Late Night Vibes',
    cover: 'https://picsum.photos/seed/pl1/300/300',
    songIds: ['2', '5', '8'],
    createdAt: Date.now() - 86400000 * 7,
  },
  {
    id: 'pl2',
    name: 'Asian Chill',
    cover: 'https://picsum.photos/seed/pl2/300/300',
    songIds: ['1', '3', '7'],
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'pl3',
    name: 'Summer Drive',
    cover: 'https://picsum.photos/seed/pl3/300/300',
    songIds: ['4', '6'],
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'pl4',
    name: 'My Favorites',
    cover: 'https://picsum.photos/seed/pl4/300/300',
    songIds: mockSongs.filter(s => s.isFavorite).map(s => s.id),
    createdAt: Date.now(),
  },
]
