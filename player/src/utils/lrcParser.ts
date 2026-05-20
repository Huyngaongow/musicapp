export interface LrcLine {
  time: number // seconds
  text: string
}

/**
 * Parse .lrc format lyrics file
 * Format: [mm:ss.xx]lyric text
 */
export function parseLrc(lrcContent: string): LrcLine[] {
  const lines = lrcContent.split('\n')
  const result: LrcLine[] = []
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/

  for (const line of lines) {
    const match = line.match(timeRegex)
    if (match) {
      const minutes = parseInt(match[1], 10)
      const seconds = parseInt(match[2], 10)
      const centiseconds = parseInt(match[3], 10)
      const text = match[4].trim()
      const time = minutes * 60 + seconds + centiseconds / (match[3].length === 3 ? 1000 : 100)
      if (text) {
        result.push({ time, text })
      }
    }
  }

  return result.sort((a, b) => a.time - b.time)
}

/**
 * Find the current lyric index based on current playback time
 */
export function getCurrentLyricIndex(lyrics: LrcLine[], currentTime: number): number {
  let index = -1
  for (let i = 0; i < lyrics.length; i++) {
    if (lyrics[i].time <= currentTime) {
      index = i
    } else {
      break
    }
  }
  return index
}
