import { useState, useEffect, useCallback } from 'react'
import { extractColors, buildGradient } from '../utils/colorUtils'
import { useUIStore } from '../stores/uiStore'

export function useColorExtract(imageUrl: string | undefined) {
  const [colors, setColors] = useState<string[]>([])
  const setBackgroundGradient = useUIStore(s => s.setBackgroundGradient)
  const setAccentColors = useUIStore(s => s.setAccentColors)

  const extract = useCallback(async (url: string) => {
    if (!url) return
    try {
      const extracted = await extractColors(url)
      setColors(extracted)
      const gradient = buildGradient(extracted)
      setBackgroundGradient(gradient)
      setAccentColors(extracted)
    } catch {
      // Use defaults
    }
  }, [setBackgroundGradient, setAccentColors])

  useEffect(() => {
    if (imageUrl) {
      extract(imageUrl)
    }
  }, [imageUrl, extract])

  return { colors }
}
