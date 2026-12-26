import { useChartColours, withAlpha } from 'ioiti-ui'
import { useEffect, useRef } from 'react'

/** Twenty days of a price: where it opened and closed, made up. */
const DAYS = Array.from({ length: 20 }, (_, index) => {
  const open = 100 + Math.sin(index / 2.4) * 9 + index * 0.6
  return { open, close: open + Math.cos(index * 1.7) * 4.5 }
})
const WIDTH = 560
const HEIGHT = 180

export default function LineChartCanvas() {
  // The design's colours as values, given again when the look changes: the canvas is drawn again, not made again.
  const colours = useChartColours()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvas.current?.getContext?.('2d')
    if (!canvas.current || !context) return
    const ratio = window.devicePixelRatio || 1
    canvas.current.width = WIDTH * ratio
    canvas.current.height = HEIGHT * ratio
    context.scale(ratio, ratio)
    context.clearRect(0, 0, WIDTH, HEIGHT)

    const values = DAYS.flatMap((day) => [day.open, day.close])
    const low = Math.min(...values)
    const high = Math.max(...values)
    const y = (value: number) => 12 + (1 - (value - low) / (high - low)) * (HEIGHT - 24)
    const step = WIDTH / DAYS.length

    context.strokeStyle = colours.grid
    context.lineWidth = 1
    for (let line = 0; line <= 4; line += 1) {
      const at = Math.round(12 + (line / 4) * (HEIGHT - 24)) + 0.5
      context.beginPath()
      context.moveTo(0, at)
      context.lineTo(WIDTH, at)
      context.stroke()
    }
    DAYS.forEach((day, index) => {
      const rose = day.close >= day.open
      const colour = rose ? colours.positive : colours.negative
      // What rose is drawn hollow, see-through; what fell, full.
      context.fillStyle = rose ? withAlpha(colour, 0.25) : colour
      context.strokeStyle = colour
      const top = y(Math.max(day.open, day.close))
      const height = Math.max(1, Math.abs(y(day.open) - y(day.close)))
      context.fillRect(index * step + 5, top, step - 10, height)
      context.strokeRect(index * step + 5.5, Math.round(top) + 0.5, step - 11, Math.round(height))
    })
    context.strokeStyle = colours.series
    context.lineWidth = 2
    context.beginPath()
    DAYS.forEach((day, index) => {
      const at = [index * step + step / 2, y((day.open + day.close) / 2)] as const
      if (index === 0) context.moveTo(...at)
      else context.lineTo(...at)
    })
    context.stroke()
  }, [colours])

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="A price over twenty days: each day a bar from its open to its close, in the colour of what rose or fell, and a line through them"
      className="h-[180px] w-full max-w-[560px]"
    />
  )
}
