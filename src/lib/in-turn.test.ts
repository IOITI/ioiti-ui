import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { blocksOf, comeInTurn } from './in-turn.js'

/** What a browser was asked to move: jsdom, which draws nothing, has no `animate`. */
const asked: { box: Element; frames: Keyframe[]; options: KeyframeAnimationOptions }[] = []

beforeEach(() => {
  asked.length = 0
  Element.prototype.animate = function (this: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
    asked.push({ box: this, frames, options })
    return {} as Animation
  } as Element['animate']
})

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'animate')
  document.documentElement.removeAttribute('data-reduced-motion')
  document.body.replaceChildren()
})

function page(html: string) {
  document.body.innerHTML = `<div>${html}</div>`
  return document.body.firstElementChild!
}

const names = (blocks: Element[]) => blocks.map((block) => block.id)

describe('the blocks of a page', () => {
  it('are what it holds, through what lays nothing out', () => {
    expect(names(blocksOf(page('<p id="title"></p><div style="display: contents"><p id="figures"></p><p id="table"></p></div>')))).toEqual(['title', 'figures', 'table'])
  })

  it('are what its one box holds, where that box draws nothing of its own', () => {
    expect(names(blocksOf(page('<div id="page"><p id="title"></p><p id="table"></p></div>')))).toEqual(['title', 'table'])
    // A card is a block, whatever is in it.
    expect(names(blocksOf(page('<div id="card" style="background-color: white"><p id="title"></p><p id="table"></p></div>')))).toEqual(['card'])
    expect(names(blocksOf(page('<div id="card" style="border: 1px solid"><p id="title"></p><p id="table"></p></div>')))).toEqual(['card'])
  })

  it('leave out what is not in its flow, or not shown', () => {
    expect(names(blocksOf(page('<p id="title"></p><p id="layer" style="position: fixed"></p><p id="gone" style="display: none"></p><svg></svg>')))).toEqual(['title'])
  })
})

describe('blocks that come in turn', () => {
  it('come from where they are told, 40 ms apart, those after the fifth with it', () => {
    comeInTurn(page('<p></p>'.repeat(7)), { y: 8, delay: 200 })
    expect(asked.map(({ options }) => options.delay)).toEqual([200, 240, 280, 320, 360, 360, 360])
    expect(asked[0].frames).toEqual([
      { opacity: 0, translate: '0px 8px' },
      { opacity: 1, translate: '0px 0px' },
    ])
    // Out of sight until their turn, and nothing of it left after.
    expect(asked[0].options.fill).toBe('backwards')
  })

  it('fade in together where motion is reduced', () => {
    document.documentElement.dataset.reducedMotion = 'always'
    comeInTurn(page('<p></p><p></p><p></p>'), { x: 14 })
    expect(asked.map(({ frames, options }) => [frames, options.delay])).toEqual(Array.from({ length: 3 }, () => [[{ opacity: 0 }, { opacity: 1 }], 0]))
  })

  it('are simply there where a browser animates nothing', () => {
    Reflect.deleteProperty(Element.prototype, 'animate')
    expect(() => comeInTurn(page('<p></p>'), { y: 8 })).not.toThrow()
  })
})
