// What scripts/changelog.mjs exports that the gallery's Changelog page reads it with (gallery/src/pages/Changelog.tsx).
export interface ChangelogVersion {
  /** `0.30.0`, `Unreleased`. */
  name: string
  /** YYYY-MM-DD; null for what is not released yet. */
  date: string | null
  /** The lines under its heading. */
  lines: string[]
}

export const UNRELEASED: string
export const SECTIONED_FROM: string
export function compareVersions(a: string, b: string): number
export function parseChangelog(text: string): { head: string[]; versions: ChangelogVersion[] }
export function linksOf(versions: ChangelogVersion[]): string[]
export function notesOf(version: ChangelogVersion): string
