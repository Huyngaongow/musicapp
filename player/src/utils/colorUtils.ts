/**
 * Extract dominant colors from an image element using canvas
 * Returns an array of [r, g, b] triplets
 */
export function extractColors(imageUrl: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = 50
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, size, size)
        const data = ctx.getImageData(0, 0, size, size).data

        // Sample pixels and find dominant colors with higher saturation priority
        const colorMap: Record<string, { count: number, rgb: number[], score: number }> = {}
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          
          // Skip completely white/black/gray to get vibrant colors
          if (Math.abs(r - g) < 20 && Math.abs(g - b) < 20) continue
          
          const rBin = Math.round(r / 32) * 32
          const gBin = Math.round(g / 32) * 32
          const bBin = Math.round(b / 32) * 32
          const key = `${rBin},${gBin},${bBin}`
          
          if (!colorMap[key]) {
            colorMap[key] = { count: 0, rgb: [rBin, gBin, bBin], score: 0 }
          }
          colorMap[key].count++
        }

        const sorted = Object.values(colorMap)
          .map(c => {
            // Calculate a simple saturation/vibrance score to prioritize rich colors
            const max = Math.max(...c.rgb)
            const min = Math.min(...c.rgb)
            const saturation = max === 0 ? 0 : (max - min) / max
            c.score = c.count * (saturation + 0.5) // Boost score by saturation
            return c
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
          .map(c => `rgb(${c.rgb[0]},${c.rgb[1]},${c.rgb[2]})`)

        resolve(sorted.length > 0 ? sorted : ['rgb(13,31,60)', 'rgb(10,22,40)'])
      } catch {
        resolve(['rgb(13,31,60)', 'rgb(10,22,40)'])
      }
    }
    img.onerror = () => resolve(['rgb(13,31,60)', 'rgb(10,22,40)'])
    img.src = imageUrl
  })
}

/**
 * Convert rgb string to darker version for background gradients
 */
export function darkenColor(rgb: string, factor = 0.4): string {
  const match = rgb.match(/rgb\((\d+),(\d+),(\d+)\)/)
  if (!match) return rgb
  const r = Math.round(parseInt(match[1]) * factor)
  const g = Math.round(parseInt(match[2]) * factor)
  const b = Math.round(parseInt(match[3]) * factor)
  return `rgb(${r},${g},${b})`
}

/**
 * Build a CSS radial gradient from extracted colors
 */
export function buildGradient(colors: string[]): string {
  const c1 = darkenColor(colors[0] || 'rgb(13,31,60)', 0.4)
  const c2 = darkenColor(colors[1] || colors[0] || 'rgb(10,22,40)', 0.25)
  const c3 = darkenColor(colors[2] || colors[0] || 'rgb(10,22,40)', 0.15)
  return `radial-gradient(ellipse at 20% 50%, ${c1} 0%, ${c2} 45%, ${c3} 75%, rgb(6,11,24) 100%)`
}
