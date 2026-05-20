import { useEffect, useRef, useCallback } from 'react'
import { usePlayerStore } from '../stores/playerStore'

export function useVisualizer(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  analyserRef: React.RefObject<AnalyserNode | null>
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

      // Smooth decay
      barHeights.current[i] = Math.max(barHeights.current[i] * 0.82, value)

      // Peak hold with fast drop
      if (value > peakHeights.current[i]) {
        peakHeights.current[i] = value
      } else {
        peakHeights.current[i] = Math.max(0, peakHeights.current[i] - 0.015)
      }

      const barH = Math.max(2, barHeights.current[i] * height)
      const peakY = (1 - peakHeights.current[i]) * height
      const x = i * (barWidth + gap)
      const y = height - barH
      const alpha = barHeights.current[i]

      // Main bar gradient: cyan -> blue -> purple
      const grad = ctx.createLinearGradient(x, y, x, height)
      grad.addColorStop(0, `rgba(168,85,247,${Math.min(1, alpha * 1.5)})`)
      grad.addColorStop(0.4, `rgba(79,127,255,${Math.min(1, alpha * 1.2)})`)
      grad.addColorStop(0.8, `rgba(0,212,255,${Math.min(1, alpha * 1.1)})`)
      grad.addColorStop(1, `rgba(0,180,255,0.08)`)

      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.roundRect(x, y, barWidth, barH, [2, 2, 0, 0])
      ctx.fill()

      // Peak dot
      if (peakHeights.current[i] > 0.05) {
        ctx.fillStyle = `rgba(255,255,255,${peakHeights.current[i] * 0.7})`
        ctx.fillRect(x, peakY - 1.5, barWidth, 1.5)
      }

      // Glow effect for tall bars
      if (alpha > 0.5) {
        ctx.shadowBlur = 8
        ctx.shadowColor = `rgba(0,212,255,${alpha * 0.4})`
        ctx.fillStyle = `rgba(0,212,255,${alpha * 0.12})`
        ctx.fillRect(x, y, barWidth, barH)
        ctx.shadowBlur = 0
      }
    }

    // Edge fade mask
    const leftFade = ctx.createLinearGradient(0, 0, width * 0.08, 0)
    leftFade.addColorStop(0, 'rgba(4,8,20,1)')
    leftFade.addColorStop(1, 'rgba(4,8,20,0)')
    ctx.fillStyle = leftFade
    ctx.fillRect(0, 0, width * 0.08, height)

    const rightFade = ctx.createLinearGradient(width * 0.92, 0, width, 0)
    rightFade.addColorStop(0, 'rgba(4,8,20,0)')
    rightFade.addColorStop(1, 'rgba(4,8,20,1)')
    ctx.fillStyle = rightFade
    ctx.fillRect(width * 0.92, 0, width * 0.08, height)

    animFrameRef.current = requestAnimationFrame(draw)
  }, [canvasRef, analyserRef, isPlaying])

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
