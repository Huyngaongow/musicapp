import { useRef } from 'react'
import { useVisualizer } from '../../hooks/useVisualizer'

interface VisualizerProps {
  analyserRef: React.RefObject<AnalyserNode | null>
  className?: string
}

export function Visualizer({ analyserRef, className = '' }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useVisualizer(canvasRef, analyserRef)

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ opacity: 0.85 }}
      />
      {/* Edge fade */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to right, transparent 0%, transparent 10%, transparent 90%, transparent 100%)',
          maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
        }}
      />
    </div>
  )
}
