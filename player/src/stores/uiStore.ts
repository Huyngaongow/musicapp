import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type NavItem = 'home' | 'discover' | 'favorites' | 'playlists' | 'downloads' | 'recent'
export type Theme = 'dark' | 'light'

interface UIState {
  activeNav: NavItem
  theme: Theme
  isMiniPlayer: boolean
  isQueueOpen: boolean
  isSidebarCollapsed: boolean
  isNowPlayingWidget: boolean
  isWidgetMode: boolean
  backgroundGradient: string
  accentColors: string[]

  // Actions
  setActiveNav: (nav: NavItem) => void
  toggleTheme: () => void
  toggleMiniPlayer: () => void
  toggleQueue: () => void
  toggleSidebar: () => void
  toggleNowPlayingWidget: () => void
  toggleWidgetMode: () => void
  setBackgroundGradient: (gradient: string) => void
  setAccentColors: (colors: string[]) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      activeNav: 'home',
      theme: 'dark',
      isMiniPlayer: false,
      isQueueOpen: false,
      isSidebarCollapsed: false,
      isNowPlayingWidget: false,
      isWidgetMode: false,
      backgroundGradient: 'radial-gradient(ellipse at 20% 50%, rgb(8,20,50) 0%, rgb(6,15,35) 50%, rgb(6,11,24) 100%)',
      accentColors: ['rgb(0,212,255)', 'rgb(100,180,255)'],

      setActiveNav: (nav) => set({ activeNav: nav }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      toggleMiniPlayer: () => set((s) => ({ isMiniPlayer: !s.isMiniPlayer })),
      toggleQueue: () => set((s) => ({ isQueueOpen: !s.isQueueOpen })),
      toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
      toggleNowPlayingWidget: () => set((s) => ({ isNowPlayingWidget: !s.isNowPlayingWidget })),
      toggleWidgetMode: () => set((s) => {
        const nextMode = !s.isWidgetMode;
        if (window.electronAPI?.setWidgetMode) {
          window.electronAPI.setWidgetMode(nextMode);
        }
        return { isWidgetMode: nextMode };
      }),
      setBackgroundGradient: (gradient) => set({ backgroundGradient: gradient }),
      setAccentColors: (colors) => set({ accentColors: colors }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        activeNav: state.activeNav,
        isSidebarCollapsed: state.isSidebarCollapsed,
      }),
    }
  )
)
