import React, { useState, useCallback } from 'react'
import { Play, Pause } from 'lucide-react'
import { formatDuration } from '../../lib/utils'

interface RecordingPlayerProps {
  duration: number
  hasRecording: boolean
}

const WAVEFORM_HEIGHTS = [
  30, 50, 70, 45, 80, 60, 90, 40, 65, 55, 75, 35, 85, 50, 70,
  45, 95, 60, 40, 75, 55, 85, 30, 65, 80, 50, 70, 45, 60, 90,
  35, 55, 75, 85, 40, 65, 50, 80, 45, 30,
]

const RecordingPlayer = React.memo(function RecordingPlayer({ duration, hasRecording }: RecordingPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const toggle = useCallback(() => setPlaying(p => !p), [])

  if (!hasRecording) {
    return (
      <div className="flex items-center gap-2 py-2" style={{ color: '#5A6480', fontSize: '12px' }}>
        No recording available
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: '#0D0F14', border: '0.5px solid #1E2130' }}>
      <button
        onClick={toggle}
        className="cursor-pointer rounded-full flex items-center justify-center shrink-0"
        style={{ width: '28px', height: '28px', backgroundColor: '#3D6BFF', color: '#fff', border: 'none' }}
      >
        {playing ? <Pause size={12} /> : <Play size={12} />}
      </button>
      <svg width="160" height="32" viewBox="0 0 160 32">
        {WAVEFORM_HEIGHTS.map((h, i) => (
          <rect
            key={i}
            x={i * 4}
            y={(32 - h * 0.32) / 2}
            width={2.5}
            height={h * 0.32}
            rx={1}
            fill="#3D6BFF"
            fillOpacity={0.4}
          />
        ))}
      </svg>
      <span className="font-mono shrink-0" style={{ color: '#9098B2', fontSize: '11px' }}>{formatDuration(duration)}</span>
    </div>
  )
})

export default RecordingPlayer
