import { useState } from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { X, Play, Pause, GripVertical, Trash2 } from 'lucide-react'
import { usePlayerStore } from '../../stores/playerStore'
import { useUIStore } from '../../stores/uiStore'
import { formatTime } from '../../utils/formatTime'

export function QueuePanel() {
  const { queue, setQueue, currentSong, isPlaying, playFromQueue, removeFromQueue } = usePlayerStore()
  const { isQueueOpen, toggleQueue } = useUIStore()
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <AnimatePresence>
      {isQueueOpen && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute right-0 top-0 bottom-0 w-80 flex flex-col z-10"
          style={{
            background: 'rgba(6,11,24,0.85)',
            backdropFilter: 'blur(24px)',
            borderLeft: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between p-4 flex-shrink-0 border-b border-white/5">
            <div className="flex items-center gap-2">
              <h3 className="text-white font-medium text-sm">Queue</h3>
              <span className="bg-white/10 text-white/60 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {queue.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQueue([])}
                className="text-white/40 hover:text-red-400 transition-colors text-xs font-medium"
              >
                Clear
              </button>
              <button
                onClick={toggleQueue}
                className="text-white/40 hover:text-white/80 transition-colors ml-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-2">
            <Reorder.Group axis="y" values={queue} onReorder={setQueue} className="space-y-1">
              <AnimatePresence initial={false}>
                {queue.map((song, index) => {
                  const isActive = song.id === currentSong?.id
                  const isHovered = hoveredIndex === index

                  return (
                    <Reorder.Item
                      key={`${song.id}-${index}`}
                      value={song}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0, marginLeft: 20 }}
                      className="relative rounded-xl overflow-hidden"
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      <div
                        className={`
                          w-full flex items-center p-2 rounded-xl text-left transition-all group
                          ${isActive
                            ? 'bg-cyan-400/10 text-white border border-cyan-400/20 shadow-[0_0_15px_rgba(0,212,255,0.1)]'
                            : 'text-white/60 hover:bg-white/5 hover:text-white/80 border border-transparent'
                          }
                        `}
                      >
                        <div className="cursor-grab active:cursor-grabbing text-white/20 hover:text-white/60 p-1 mr-1">
                          <GripVertical className="w-3.5 h-3.5" />
                        </div>

                        <div className="relative w-9 h-9 flex-shrink-0 mr-3 cursor-pointer" onClick={() => playFromQueue(index)}>
                          <img
                            src={song.cover}
                            alt=""
                            className="w-full h-full rounded-lg object-cover"
                          />
                          {isActive && (
                            <div className="absolute inset-0 rounded-lg bg-black/40 flex items-center justify-center">
                              {isPlaying
                                ? <Pause className="w-3 h-3 text-cyan-400" />
                                : <Play className="w-3 h-3 text-cyan-400" />
                              }
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 cursor-pointer" onClick={() => playFromQueue(index)}>
                          <p className={`text-xs font-medium truncate ${isActive ? 'text-cyan-400' : ''}`}>
                            {song.title}
                          </p>
                          <p className="text-white/40 text-[11px] truncate">{song.artist}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <AnimatePresence>
                            {isHovered && (
                              <motion.button
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5 }}
                                onClick={() => removeFromQueue(song.id)}
                                className="text-white/40 hover:text-red-400 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </motion.button>
                            )}
                          </AnimatePresence>
                          {!isHovered && (
                            <span className="text-white/30 text-xs flex-shrink-0 tabular-nums w-10 text-right">
                              {formatTime(song.duration)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Reorder.Item>
                  )
                })}
              </AnimatePresence>
            </Reorder.Group>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
