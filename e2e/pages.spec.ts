// Every page of the gallery loads, says what it is, and says nothing wrong (fixtures.ts): in Chromium all of them, in
// English and with its components in French; in Firefox and WebKit the ones tagged @smoke.
import { arrived, expect, inFrench, test } from './fixtures'
import { PAGES, SMOKE } from './pages'

for (const page of PAGES) {
  test(`${page.label} (${page.path}) loads, and says nothing wrong`, { tag: SMOKE.has(page.path) ? ['@smoke'] : [] }, async ({ page: tab }) => {
    await tab.goto(page.path)
    await arrived(tab)
  })

  test(`${page.label} (${page.path}) in French loads, and says nothing wrong`, async ({ page: tab }) => {
    await inFrench(tab)
    await tab.goto(page.path)
    await arrived(tab)
  })
}

// A font that comes late makes a line of code fit: its fade and its scrollbar go, what is around it is resized, and the page
// says nothing wrong (Safari told it of an error: src/lib/fading-edges.ts). The line is made wider by hand: how much wider the
// font before is, is the system's own.
test('A line of code that fits at last says nothing wrong', { tag: ['@smoke'] }, async ({ page: tab }) => {
  await tab.goto('/components/layout/filter-bar')
  await arrived(tab)
  const told = await tab
    .locator('main pre:visible')
    .first()
    .evaluate(async (pre: HTMLPreElement) => {
      const [block, code] = [pre.closest('figure')!, pre.querySelector('code')!]
      const more = async () => {
        for (let frames = 4; frames > 0; frames -= 1) await new Promise(requestAnimationFrame)
        return pre.dataset.more ?? 'all in sight'
      }
      // Narrower than its longest line, which says how wide that is; then a pixel wider than it takes.
      block.style.width = '120px'
      await more()
      const { paddingLeft, paddingRight } = getComputedStyle(pre)
      const around = block.offsetWidth - pre.clientWidth + Number.parseFloat(paddingLeft) + Number.parseFloat(paddingRight)
      block.style.width = `${Math.ceil(code.getBoundingClientRect().width) + 1 + around}px`
      const fits = await more()
      code.style.letterSpacing = '0.5px'
      const wider = await more()
      code.style.letterSpacing = ''
      return [fits, wider, await more()]
    })
  expect(told).toEqual(['all in sight', 'end', 'all in sight'])
})
