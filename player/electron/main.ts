process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = 'true'

// Polyfill File and Blob for undici / yt-search which requires it globally in Node 18
import { File, Blob } from 'buffer'
if (typeof global.File === 'undefined') {
  (global as any).File = File
}
if (typeof global.Blob === 'undefined') {
  (global as any).Blob = Blob
}

import { app, BrowserWindow, ipcMain, dialog, shell, Notification, protocol, net } from 'electron'
import { fileURLToPath, pathToFileURL } from 'url'
import path from 'path'
import fs from 'fs'
import express from 'express'
import cors from 'cors'
// yt-search and ytdl-core are dynamically imported to prevent Vite hoisting above the polyfill

// Register schemes as privileged before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'localfile',
    privileges: {
      standard: true,
      secure: true,
      bypassCSP: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
])

const __dirname = path.dirname(fileURLToPath(import.meta.url))

process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    vibrancy: 'under-window',
    visualEffectState: 'active',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true, // keep security enabled
      sandbox: false,    // required for preload with contextBridge
    },
  })

  // Set Content Security Policy & CORS headers
  win.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = { ...details.responseHeaders }

    // Remove existing CORS headers to prevent "Multiple Values" errors (e.g., "*, *")
    for (const key of Object.keys(responseHeaders)) {
      if (key.toLowerCase().startsWith('access-control-allow-')) {
        delete responseHeaders[key]
      }
    }

    // Add CORS headers to all responses so Web Audio API can retrieve them without muting
    responseHeaders['Access-Control-Allow-Origin'] = ['*']
    responseHeaders['Access-Control-Allow-Headers'] = ['*']
    responseHeaders['Access-Control-Allow-Methods'] = ['*']

    responseHeaders['Content-Security-Policy'] = [
      `default-src 'self' 'unsafe-inline' https: data: blob: media-src 'self' http://localhost:* file: blob: localfile:;
       img-src 'self' https: data: blob: file: localfile: http://localhost:* yt3.ggpht.com i.ytimg.com;
       script-src 'self' 'unsafe-inline' 'unsafe-eval';
       style-src 'self' 'unsafe-inline' https:;
       font-src 'self' https: data:;
       connect-src 'self' http://localhost:* https: ws: wss:;`,
    ]

    callback({ responseHeaders })
  })

  win.setMenuBarVisibility(false)

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// IPC: Window controls
let originalBounds: Electron.Rectangle | null = null

ipcMain.on('window-minimize', () => win?.minimize())
ipcMain.on('window-maximize', () => {
  if (win?.isMaximized()) {
    win.unmaximize()
  } else {
    win?.maximize()
  }
})
ipcMain.on('window-close', () => win?.close())
ipcMain.handle('window-is-maximized', () => win?.isMaximized())

ipcMain.on('set-widget-mode', (_event, isWidget: boolean) => {
  if (!win) return
  if (isWidget) {
    originalBounds = win.getBounds()
    win.setMinimumSize(0, 0)
    win.setSize(740, 280, true)
    win.setResizable(false)
    win.setMaximizable(false)
    win.setAlwaysOnTop(true, 'floating')
  } else {
    win.setResizable(true)
    win.setMaximizable(true)
    if (originalBounds) {
      win.setBounds(originalBounds, true)
    } else {
      win.setSize(1280, 800, true)
    }
    win.setMinimumSize(900, 600)
    win.setAlwaysOnTop(false)
  }
})

// IPC: Open file dialog for MP3 import
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(win!, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Audio Files', extensions: ['mp3', 'flac', 'wav', 'ogg', 'm4a', 'aac'] },
    ],
  })
  return result.filePaths
})

// IPC: Open folder dialog for music library
ipcMain.handle('open-folder-dialog', async () => {
  const result = await dialog.showOpenDialog(win!, {
    properties: ['openDirectory'],
  })
  return result.filePaths[0] || null
})

// IPC: Scan directory for audio files
ipcMain.handle('scan-directory', async (_event, dirPath: string) => {
  const audioExtensions = ['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac']
  const files: string[] = []

  function scan(dir: string) {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          scan(fullPath)
        } else if (audioExtensions.includes(path.extname(entry.name).toLowerCase())) {
          files.push(fullPath)
        }
      }
    } catch { /* ignore permission errors */ }
  }

  scan(dirPath)
  return files
})

// IPC: Read LRC lyrics file
ipcMain.handle('read-lrc-file', async (_event, filePath: string) => {
  try {
    const lrcPath = filePath.replace(/\.[^.]+$/, '.lrc')
    if (fs.existsSync(lrcPath)) {
      return fs.readFileSync(lrcPath, 'utf-8')
    }
    return null
  } catch {
    return null
  }
})

// IPC: Read file as base64 (for album art from local files)
ipcMain.handle('read-file-base64', async (_event, filePath: string) => {
  try {
    const data = fs.readFileSync(filePath)
    return `data:image/jpeg;base64,${data.toString('base64')}`
  } catch {
    return null
  }
})

// IPC: Show notification
ipcMain.on('show-notification', (_event, { title, body }: { title: string; body: string }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show()
  }
})

// IPC: Open external URL
ipcMain.on('open-external', (_event, url: string) => {
  shell.openExternal(url)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Register a custom 'localfile' protocol so the renderer can load
// local audio/image files without disabling webSecurity
// Usage in renderer: src="localfile:///C:/path/to/song.mp3"
// --- START EXPRESS BACKEND ---
const server = express()
server.use(cors())

server.get('/api/search', async (req: any, res: any) => {
  try {
    const q = req.query.q as string
    if (!q) return res.json([])
    
    // Dynamic import to respect polyfill order
    const ytSearchModule = await import('yt-search')
    const ytSearch = ytSearchModule.default || ytSearchModule
    
    const r = await ytSearch(q)
    
    // Score and filter videos
    const scoredVideos = r.videos.map((v: any) => {
      let score = 0
      const title = v.title.toLowerCase()
      const author = v.author.name.toLowerCase()
      
      // Positive keywords (music)
      if (/(official music video|official audio|official video|mv|lyrics|lyric|cover|audio)/i.test(title)) score += 10
      if (/(vevo|- topic)/i.test(author)) score += 15
      
      // Negative keywords (not music)
      if (/(review|reaction|vlog|podcast|hướng dẫn|tutorial|gameplay|live stream|karaoke)/i.test(title)) score -= 20

      return { video: v, score }
    })

    // Sort by score descending and take top 8
    scoredVideos.sort((a: any, b: any) => b.score - a.score)
    const topVideos = scoredVideos.slice(0, 8).map((sv: any) => sv.video)

    const videos = topVideos.map((v: any) => ({
      id: `yt_${v.videoId}`,
      title: v.title,
      artist: v.author.name,
      album: 'YouTube',
      cover: v.thumbnail,
      duration: v.duration.seconds,
      src: `http://localhost:3001/api/stream?id=${v.videoId}`,
      lrc: '',
      isFavorite: false,
      genre: 'Online',
      isOnline: true,
      youtubeId: v.videoId
    }))
    res.json(videos)
  } catch (err) {
    res.status(500).json({ error: String(err) })
  }
})

server.get('/api/stream', async (req: any, res: any) => {
  const id = req.query.id as string
  if (!id) return res.status(400).send('No id')
  try {
    const ytDlModule = await import('youtube-dl-exec')
    const ytDl = ytDlModule.default || ytDlModule

    // Fetch direct audio url using yt-dlp
    const url = await ytDl(`https://www.youtube.com/watch?v=${id}`, {
      getUrl: true,
      format: 'bestaudio'
    })

    const https = await import('https')
    
    // Forward Range header from the frontend to support seeking and proper audio decoding
    const options: any = { headers: {} }
    if (req.headers.range) {
      options.headers['Range'] = req.headers.range
    }

    https.get(url as string, options, (streamRes: any) => {
      // Forward the HTTP status code (e.g., 200 or 206)
      res.status(streamRes.statusCode)
      
      // Forward all relevant headers (Content-Type, Content-Length, Content-Range, Accept-Ranges, etc.)
      for (const [key, value] of Object.entries(streamRes.headers)) {
        if (value) res.setHeader(key, value)
      }
      
      streamRes.pipe(res)
      
      streamRes.on('error', (err: any) => {
        console.error('HTTPS Proxy Stream Error:', err)
        if (!res.headersSent) res.status(500).end()
      })
    }).on('error', (err: any) => {
      console.error('HTTPS Proxy Request Error:', err)
      if (!res.headersSent) res.status(500).end()
    })

  } catch (err) {
    console.error('YTDL Stream error:', err)
    if (!res.headersSent) res.status(500).end()
  }
})

server.get('/api/lyrics', async (req: any, res: any) => {
  try {
    const track = req.query.track as string
    const artist = req.query.artist as string
    if (!track) return res.json(null)
    
    const url = new URL('https://lrclib.net/api/get')
    url.searchParams.append('track_name', track)
    if (artist) url.searchParams.append('artist_name', artist)
    
    const resp = await fetch(url.toString())
    if (!resp.ok) return res.json(null)
    
    const data = await resp.json()
    res.json(data.syncedLyrics || null)
  } catch {
    res.json(null)
  }
})

server.listen(3001, () => {
  console.log('Express backend running on port 3001')
})
// --- END EXPRESS BACKEND ---

app.whenReady().then(() => {
  protocol.handle('localfile', (request) => {
    const filePath = decodeURIComponent(
      request.url.slice('localfile:///'.length)
    )
    return net.fetch(pathToFileURL(filePath).toString())
  })
  createWindow()
})
