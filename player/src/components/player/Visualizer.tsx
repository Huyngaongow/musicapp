import { useRef } from 'react'
import { useVisualizer } from '../../hooks/useVisualizer'

interface VisualizerProps {
  analyserRef: React.RefObject<AnalyserNode | null>
  className?: string
  colors?: string[]
}

export function Visualizer({ analyserRef, className = '', colors = [] }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useVisualizer(canvasRef, analyserRef, colors)

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{
          opacity: 0.85,
          maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        }}
      />
    </div>
  )
}
