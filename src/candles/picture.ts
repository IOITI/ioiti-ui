// The chart as a picture (`pictureRef`): taken at once, at the size it is seen, on the ground it stands on. The library
// draws on a transparent background: without its ground, a chart would be its text alone where the picture goes.

/** The colour behind an element: its own background, else the nearest of its parents'; none where all are clear. */
export function groundOf(element: Element | null): string | null {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const colour = getComputedStyle(node).backgroundColor
    if (colour && colour !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(colour)) return colour
  }
  return null
}

/** `canvas` drawn on `colour`; itself where there is no colour, or no canvas to draw on (a test's). */
export function onGround(canvas: HTMLCanvasElement, colour: string | null): HTMLCanvasElement {
  if (!colour) return canvas
  const filled = document.createElement('canvas')
  filled.width = canvas.width
  filled.height = canvas.height
  let context: CanvasRenderingContext2D | null = null
  try {
    context = filled.getContext?.('2d') ?? null
  } catch {
    // jsdom has no canvas: it says so, and draws nothing.
  }
  if (!context) return canvas
  context.fillStyle = colour
  context.fillRect(0, 0, filled.width, filled.height)
  context.drawImage(canvas, 0, 0)
  return filled
}
