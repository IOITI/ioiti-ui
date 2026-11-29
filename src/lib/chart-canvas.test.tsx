import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { readChartColours, useChartColours, withAlpha } from './chart-canvas.js'

afterEach(() => {
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-accent')
  document.documentElement.removeAttribute('data-material')
  document.documentElement.style.cssText = ''
})

let drawn = 0
function Chart() {
  const colours = useChartColours()
  drawn += 1
  return <p>{`${colours.series} ${colours.text} ${colours.compare[1]} ${colours.tones.positive}`}</p>
}

describe('the design\'s colours, for a chart on a canvas', () => {
  it('are the stylesheet\'s where it says them, the accent\'s series among them, each a value', () => {
    // As accents.css says it: the series is the brand's, a custom property a canvas does not know.
    document.documentElement.style.setProperty('--brand', '#7C3AED')
    document.documentElement.style.setProperty('--chart-series', 'var(--brand)')
    document.documentElement.style.setProperty('--chart-grid', ' #e4e4e7 ')
    const colours = readChartColours()
    expect(colours.series).toBe('#7c3aed')
    expect(colours.grid).toBe('#e4e4e7')
  })

  it('are the design\'s own for the theme in force, where no stylesheet says them', () => {
    expect(readChartColours()).toMatchObject({ series: '#2563eb', negative: '#dc2626', text: '#52525b', compare: ['#2563eb', '#e8590c', '#0d9488', '#e65ccf'] })
    document.documentElement.classList.add('dark')
    expect(readChartColours()).toMatchObject({ series: '#3b82f6', negative: '#ef4444', text: '#a1a1a6', tones: { positive: '#34d399' } })
  })

  it('are given again to a chart when the theme, the accent or the material changes, and not otherwise', async () => {
    drawn = 0
    render(<Chart />)
    expect(screen.getByText('#2563eb #52525b #e8590c #047857')).toBeInTheDocument()
    const once = drawn

    await act(async () => {
      document.documentElement.classList.add('dark')
      await Promise.resolve()
    })
    expect(await screen.findByText('#3b82f6 #a1a1a6 #d95926 #34d399')).toBeInTheDocument()

    // An accent's series, as its stylesheet would say it once the attribute is there.
    await act(async () => {
      document.documentElement.style.setProperty('--chart-series', '#9569fe')
      document.documentElement.setAttribute('data-accent', 'violet')
      await Promise.resolve()
    })
    expect(await screen.findByText('#9569fe #a1a1a6 #d95926 #34d399')).toBeInTheDocument()

    // Another attribute of the page is no change of look: the chart is not drawn again.
    const before = drawn
    await act(async () => {
      document.documentElement.setAttribute('lang', 'fr')
      await Promise.resolve()
    })
    expect(drawn).toBe(before)
    expect(before).toBeGreaterThan(once)
    document.documentElement.removeAttribute('lang')
  })

  it('makes a hex see-through, and gives any other colour back as it is', () => {
    expect(withAlpha('#059669', 0.25)).toBe('rgba(5, 150, 105, 0.25)')
    expect(withAlpha('#FFF', 0.5)).toBe('rgba(255, 255, 255, 0.5)')
    expect(withAlpha('transparent', 0.25)).toBe('transparent')
    expect(withAlpha('rgb(5 150 105)', 0.25)).toBe('rgb(5 150 105)')
  })
})
