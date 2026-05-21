import { useEffect, useRef, useCallback } from 'react'
import { usePlayerStore } from '../stores/playerStore'

export function useVisualizer(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  analyserRef: React.RefObject<AnalyserNode | null>,
  colors: string[] = []
) {
  const animFrameRef = useRef<number>(0)
  const isPlaying = usePlayerStore(s => s.isPlaying)
  const barHeights = useRef<number[]>([])
  const peakHeights = useRef<number[]>([])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const analyser = analyserRef.current

    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const barCount = 64
    const width = canvas.width
    const height = canvas.height

    ctx.clearRect(0, 0, width, height)

    let dataArray: Uint8Array

    if (analyser) {
      dataArray = new Uint8Array(analyser.frequencyBinCount)
      analyser.getByteFrequencyData(dataArray as any)
    } else {
      dataArray = new Uint8Array(barCount)
      const t = Date.now() / 1000
      for (let i = 0; i < barCount; i++) {
        if (!isPlaying) { dataArray[i] = 8; continue }
        const base = Math.sin(t * 2.5 + i * 0.22) * 0.5 + 0.5
        const wave1 = Math.sin(t * 4.1 + i * 0.38) * 0.25
        const wave2 = Math.cos(t * 1.8 + i * 0.15) * 0.15
        dataArray[i] = Math.round((base + wave1 + wave2) * 180)
      }
    }

    const gap = 2
    const barWidth = (width - gap * (barCount - 1)) / barCount

    // Init arrays
    if (barHeights.current.length !== barCount) {
      barHeights.current = new Array(barCount).fill(0)
      peakHeights.current = new Array(barCount).fill(0)
    }

    for (let i = 0; i < barCount; i++) {
      const srcIdx = Math.floor((i / barCount) * (dataArray.length * 0.7))
      const value = dataArray[srcIdx] / 255

      // Smooth decay (increased from 0.82 to 0.88 for smoother bars)
      barHeights.current[i] = Math.max(barHeights.current[i] * 0.88, value)

      // Peak hold with fast drop
      if (value > peakHeights.current[i]) {
        peakHeights.current[i] = value
      } else {
        peakHeights.current[i] = Math.max(0, peakHeights.current[i] - 0.012)
      }

      const barH = Math.max(2, barHeights.current[i] * height)
      const peakY = (1 - peakHeights.current[i]) * height
      const x = i * (barWidth + gap)
      const y = height - barH
      const alpha = barHeights.current[i]

      // Main bar gradient: adaptive to album art
      const grad = ctx.createLinearGradient(x, y, x, height)
      
      const c1 = colors[0] || '168, 85, 247' // Purple fallback
      const c2 = colors[1] || '79, 127, 255' // Blue fallback
      const c3 = colors[2] || '0, 212, 255'  // Cyan fallback
      
      const toRgba = (colorStr: string, a: number) => {
        if (colorStr.startsWith('rgb(')) {
          return colorStr.replace('rgb(', 'rgba(').replace(')', `, ${a})`)
        }
        return `rgba(${colorStr}, ${a})`
      }

      grad.addColorStop(0, toRgba(c1, Math.min(1, alpha * 1.5)))
      grad.addColorStop(0.4, toRgba(c2, Math.min(1, alpha * 1.2)))
      grad.addColorStop(0.8, toRgba(c3, Math.min(1, alpha * 1.1)))
      grad.addColorStop(1, toRgba(c3, 0.08))

      ctx.fillStyle = grad
      ctx.beginPath()
      
      // Use bezier easing for bar heights
      const easedH = Math.pow(alpha, 1.2) * height
      const finalH = Math.max(2, easedH)
      
      ctx.roundRect(x, height - finalH, barWidth, finalH, [2, 2, 0, 0])
      ctx.fill()

      // Peak dot
      if (peakHeights.current[i] > 0.05) {
        ctx.fillStyle = `rgba(255,255,255,${peakHeights.current[i] * 0.7})`
        ctx.fillRect(x, peakY - 1.5, barWidth, 1.5)
      }

      // Glow effect for tall bars & bass (i < 8)
      if (alpha > 0.5 || (i < 8 && alpha > 0.6)) {
        const glowColor = toRgba(c3, 1) // Base cyan fallback
        ctx.shadowBlur = i < 8 ? 16 : 8
        ctx.shadowColor = toRgba(c3, alpha * 0.5)
        ctx.fillStyle = toRgba(c3, alpha * 0.15)
        ctx.fillRect(x, height - Math.max(2, Math.pow(alpha, 1.2) * height), barWidth, Math.max(2, Math.pow(alpha, 1.2) * height))
        ctx.shadowBlur = 0
      }
    }

    // Edge fade is now handled via CSS mask on the canvas

    animFrameRef.current = requestAnimationFrame(draw)
  }, [canvasRef, analyserRef, isPlaying, colors])

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(draw)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [draw])

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth
        canvas.height = canvas.parentElement.clientHeight
      }
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [canvasRef])
}
