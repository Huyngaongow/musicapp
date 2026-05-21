import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Music, FolderOpen } from 'lucide-react'
import { useLibraryStore } from '../../stores/libraryStore'
import { type Song } from '../../data/mockSongs'

export function ImportDrop() {
  const [isDragging, setIsDragging] = useState(false)
  const { addSongs } = useLibraryStore()

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    const audioFiles = fileArray.filter(f =>
      /\.(mp3|flac|wav|ogg|m4a|aac)$/i.test(f.name)
    )
    const lrcFiles = fileArray.filter(f => /\.lrc$/i.test(f.name))

    const songs: Song[] = await Promise.all(audioFiles.map(async file => {
      const baseName = file.name.replace(/\.[^.]+$/, '')
      const matchLrc = lrcFiles.find(f => f.name.replace(/\.[^.]+$/, '') === baseName)
      let lrcText: string | undefined
      if (matchLrc) {
        lrcText = await matchLrc.text()
      } else if (window.electronAPI && (file as any).path) {
        const lrc = await window.electronAPI.readLrcFile((file as any).path)
        if (lrc) lrcText = lrc
      }

      return {
        id: `local_${Date.now()}_${Math.random()}`,
        title: baseName,
        artist: 'Unknown Artist',
        album: 'Local Library',
        genre: 'Unknown',
        duration: 0,
        cover: 'https://picsum.photos/seed/local/400/400',
        src: URL.createObjectURL(file),
        isFavorite: false,
        addedAt: Date.now(),
        lrc: lrcText
      }
    }))

    if (songs.length > 0) {
      addSongs(songs)
    }
  }, [addSongs])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    processFiles(e.dataTransfer.files)
  }, [processFiles])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files)
  }, [processFiles])

  const handleFolderImport = async () => {
    if (window.electronAPI) {
      const dirPath = await window.electronAPI.openFolderDialog()
      if (dirPath) {
        const filePaths = await window.electronAPI.scanDirectory(dirPath)
        const songs: Song[] = await Promise.all(filePaths.map(async fp => {
          const lrc = await window.electronAPI.readLrcFile(fp)
          return {
            id: `local_${Date.now()}_${Math.random()}`,
            title: fp.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, '') || 'Unknown',
            artist: 'Unknown Artist',
            album: 'Local Library',
            genre: 'Unknown',
            duration: 0,
            cover: 'https://picsum.photos/seed/local2/400/400',
            src: `localfile:///${fp.replace(/\\/g, '/')}`,
            isFavorite: false,
            addedAt: Date.now(),
            lrc: lrc || undefined
          }
        }))
        addSongs(songs)
      }
    } else {
      // Web fallback: trigger file input
      document.getElementById('file-import-input')?.click()
    }
  }

  return (
    <motion.div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      animate={{
        borderColor: isDragging ? 'rgba(0,212,255,0.6)' : 'rgba(255,255,255,0.1)',
        background: isDragging ? 'rgba(0,212,255,0.05)' : 'transparent',
      }}
      className="rounded-2xl border-2 border-dashed p-8 text-center transition-all"
    >
      <input
        id="file-import-input"
        type="file"
        multiple
        accept=".mp3,.flac,.wav,.ogg,.m4a,.aac"
        className="hidden"
        onChange={handleFileInput}
      />

      <AnimatePresence mode="wait">
        {isDragging ? (
          <motion.div
            key="dragging"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center gap-3"
          >
            <Music className="w-10 h-10 text-cyan-400" />
            <p className="text-cyan-400 font-medium">Drop to import!</p>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <Upload className="w-8 h-8 text-white/25" />
            <div>
              <p className="text-white/50 text-sm mb-1">Drag & drop audio files here</p>
              <p className="text-white/25 text-xs">MP3, FLAC, WAV, OGG, M4A supported</p>
            </div>
            <div className="flex gap-2">
              <label
                htmlFor="file-import-input"
                className="px-4 py-2 rounded-xl text-xs text-white/60 cursor-pointer hover:text-white/90 hover:bg-white/8 transition-all"
                style={{ border: '1px solid rgba(255,255,255,0.1)' }}
              >
                Import Files
              </label>
              <button
                onClick={handleFolderImport}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs text-white/60 hover:text-white/90 hover:bg-white/8 transition-all"
                style={{ border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <FolderOpen className="w-3 h-3" />
                Import Folder
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
