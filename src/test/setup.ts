import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Without vitest globals, Testing Library does not unmount between tests by itself.
afterEach(cleanup)

// CodeMirror measures text through a Range, which jsdom lays out nowhere and cannot measure: none of its boxes,
// as none of jsdom's elements has one (it logged "getClientRects is not a function" on every editor).
if (typeof Range !== 'undefined') {
  Range.prototype.getClientRects ??= function () {
    return Object.assign([], { item: () => null }) as unknown as DOMRectList
  }
  Range.prototype.getBoundingClientRect ??= () => new DOMRect()
}

// Lightweight Charts draws on a canvas, which jsdom has none of: every test is given the stand-in, which records what
// was asked of the library (test/fake-charts.ts). A browser draws the real one (e2e/).
vi.mock('lightweight-charts', async () => (await import('../../test/fake-charts.js')).fakeLightweightCharts)
