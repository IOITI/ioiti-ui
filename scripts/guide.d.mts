// What scripts/guide.mjs exports, for the test that reads it (gallery/src/catalogue/guide.test.ts).
export interface GuideExample {
  id: string
  title: string
  description?: string
}
export interface GuideFamily {
  slug: string
  name: string
  names: string[]
  entry?: string
  examples: GuideExample[]
}
export interface GuideCategory {
  slug: string
  label: string
  summary: string
  choose?: { heading: string; rows: { family: string; when: string }[] }
  families: GuideFamily[]
}
export interface GuideProps {
  props: { name: string; type: string; values?: string[]; required?: boolean; default?: string; description?: string; deprecated?: string }[]
  inherits?: { element?: string; component?: string }
}

export const block: {
  START: string
  END: string
  blockFor(words: string, places: { guide: string; package: string }): string
  blockIn(text: string): string | undefined
  withBlock(text: string | undefined, block: string): string
}
export function categories(): Promise<GuideCategory[]>
export function guidelinesOf(family: GuideFamily): string
export function summaryOf(markdown: string): string
export function listOf(groups: GuideCategory[]): string
export function wordsOf(groups: GuideCategory[]): string
export function componentFile(category: GuideCategory, family: GuideFamily, props: Record<string, GuideProps>): string
export function examplePaths(groups: GuideCategory[]): string[]
export function writeGuide(out?: string): Promise<{ components: number; examples: number }>
export function templateWith(): Promise<{ text: string; written: string }>
export const PATTERNS: string[]
