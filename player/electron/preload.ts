import { contextBridge, ipcRenderer } from 'electron'

// Expose safe IPC API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),

  // File access
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  openFolderDialog: () => ipcRenderer.invoke('open-folder-dialog'),
  scanDirectory: (dirPath: string) => ipcRenderer.invoke('scan-directory', dirPath),
  readLrcFile: (filePath: string) => ipcRenderer.invoke('read-lrc-file', filePath),
  readFileBase64: (filePath: string) => ipcRenderer.invoke('read-file-base64', filePath),

  // Notifications
  showNotification: (title: string, body: string) =>
    ipcRenderer.send('show-notification', { title, body }),

  // External
  openExternal: (url: string) => ipcRenderer.send('open-external', url),
  
  // Widget Mode
  setWidgetMode: (isWidget: boolean) => ipcRenderer.send('set-widget-mode', isWidget),
})

// Declare global type for TypeScript
declare global {
  interface Window {
    electronAPI: {
      minimize: () => void
      maximize: () => void
      close: () => void
      isMaximized: () => Promise<boolean>
      openFileDialog: () => Promise<string[]>
      openFolderDialog: () => Promise<string | null>
      scanDirectory: (dirPath: string) => Promise<string[]>
      readLrcFile: (filePath: string) => Promise<string | null>
      readFileBase64: (filePath: string) => Promise<string | null>
      showNotification: (title: string, body: string) => void
      openExternal: (url: string) => void
      setWidgetMode: (isWidget: boolean) => void
    }
  }
}
