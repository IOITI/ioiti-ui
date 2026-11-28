#!/usr/bin/env node
// ioiti-ui: what an application made with the package asks of it, from a terminal.
//
//   npx ioiti-ui guide [file] [--check]
//
// guide writes the package's guide for the agents that write the application (the rules of the design, the list of the
// components and when each is the one to use, where to read more) into its AGENTS.md, or the file given: between two
// marks, in place of the block it held, and nothing outside them. The words are those of the version installed: run
// it again after an update. --check writes nothing and fails (exit 1) where the file holds no block or another
// version's, for CI.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { blockFor, blockIn, START, withBlock } from './block.js'

const say = (text = '') => process.stdout.write(`${text}\n`)
function fail(text: string): never {
  process.stderr.write(`ioiti-ui: ${text}\n`)
  process.exit(2)
}

const USAGE = 'npx ioiti-ui guide [file] [--check]: the guide for the application\'s agents, written into its AGENTS.md'

const [command, ...rest] = process.argv.slice(2)
const flags = new Set(rest.filter((argument) => argument.startsWith('--')))
const given = rest.filter((argument) => !argument.startsWith('--'))

/** The package this command is of: two folders up from dist/doctor/. */
const OWN = fileURLToPath(new URL('../..', import.meta.url)).replace(/[/\\]$/, '')

/**
 * The package as the application names it: `node_modules/ioiti-ui` of the folder the command runs in, where it is
 * (a `file:` link stays a path of the application), the command's own otherwise.
 */
function packageFolder(): string {
  const local = join(process.cwd(), 'node_modules', 'ioiti-ui')
  return existsSync(join(local, 'dist', 'guide', 'block.md')) ? local : OWN
}

function guide(): void {
  for (const flag of flags) if (flag !== '--check') fail(`${flag}? guide takes --check and a file`)
  if (given.length > 1) fail(`one file at a time: ${given.join(', ')}`)
  const file = resolve(given[0] ?? 'AGENTS.md')
  const name = relative(process.cwd(), file) || file

  let words: string
  try {
    words = readFileSync(join(OWN, 'dist', 'guide', 'block.md'), 'utf8')
  } catch {
    return fail('its guide is not built (dist/guide/block.md): npm run build, in the package')
  }
  const from = (folder: string) => (relative(dirname(file), folder) || '.').split(sep).join('/')
  const pack = packageFolder()
  const block = blockFor(words, { guide: from(join(pack, 'dist', 'guide')), package: from(pack) })

  const text = existsSync(file) ? readFileSync(file, 'utf8') : undefined
  const held = text === undefined ? undefined : blockIn(text)
  if (text !== undefined && held === undefined && text.includes(START)) {
    fail(`${name}: the block starts and does not end (its last mark is gone): take what is left of it out, then again`)
  }
  if (held === block) {
    say(`${name} holds the guide of the ioiti-ui installed.`)
    return
  }
  const again = `npx ioiti-ui guide${given[0] ? ` ${given[0]}` : ''}`
  if (flags.has('--check')) {
    say(
      text === undefined
        ? `${name}: no such file. ${again} writes it, with the guide.`
        : held === undefined
          ? `${name} holds no guide of ioiti-ui. ${again} writes it there.`
          : `${name} holds the guide of another version of ioiti-ui. ${again} writes today's.`,
    )
    process.exit(1)
  }
  writeFileSync(file, withBlock(text, block))
  say(
    text === undefined
      ? `${name} written, with the guide of the ioiti-ui installed.`
      : held === undefined
        ? `${name}: the guide of the ioiti-ui installed written at its end.`
        : `${name}: the guide written again, as the ioiti-ui installed says it.`,
  )
}

if (command === 'guide') guide()
else if (!command || command === '--help') say(USAGE)
else fail(`${command}? ${USAGE}`)
