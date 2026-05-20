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

        // Sample pixels and find dominant colors
        const colorMap: Record<string, number> = {}
        for (let i = 0; i < data.length; i += 16) {
          const r = Math.round(data[i] / 32) * 32
          const g = Math.round(data[i + 1] / 32) * 32
          const b = Math.round(data[i + 2] / 32) * 32
          const key = `${r},${g},${b}`
          colorMap[key] = (colorMap[key] || 0) + 1
        }

        const sorted = Object.entries(colorMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([key]) => {
            const [r, g, b] = key.split(',').map(Number)
            return `rgb(${r},${g},${b})`
          })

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
  const c1 = darkenColor(colors[0] || 'rgb(13,31,60)', 0.35)
  const c2 = darkenColor(colors[1] || 'rgb(10,22,40)', 0.25)
  return `radial-gradient(ellipse at 20% 50%, ${c1} 0%, ${c2} 50%, rgb(6,11,24) 100%)`
}
