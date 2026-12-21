#!/usr/bin/env node
// ioiti-ui: what an application made with the package asks of it, from a terminal.
//
//   npx ioiti-ui guide [file] [--check]
//   npx ioiti-ui doctor [paths…] [--check] [--update-baseline] [--json]
//   npx ioiti-ui doctor [paths…] --fix [--dry-run]
//
// guide writes the package's guide for the agents that write the application (the rules of the design, the list of the
// components and when each is the one to use, where to read more) into its AGENTS.md, or the file given: between two
// marks, in place of the block it held, and nothing outside them. The words are those of the version installed: run
// it again after an update. --check writes nothing and fails (exit 1) where the file holds no block or another
// version's, for CI.
//
// doctor reads the application's code (src/ by default, its tests left out) with its own TypeScript and says what it
// wrote by hand that the package has: a table in the classes of a Table, a grid of tiles in a KpiGrid's, a title
// where a Hint says it (drift); and what may be the package's, a list of terms, buttons pressed one at a time, a colour
// in a class without its other theme's beside it (advice). It changes nothing. --update-baseline keeps today's drift in ioiti-doctor.json, which
// only shrinks afterwards; --check fails (exit 1) on drift the baseline does not hold, and on a baseline that holds
// more than there is, for CI. A line above, `// ioiti-ui: by hand, <why>`, says one is on purpose.
//
// doctor --fix rewrites, in place, what can be the component with no class moving: a table in a density's classes as a
// Table (a part keeps as its own classes those the density does not give; a frame that only let it scroll goes), a
// grid of tiles as a KpiGrid. The formatting is kept. What it leaves by hand it says, with why. --dry-run says what it
// would do and writes nothing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { filesUnder } from '../codemod/files.js';
import { compare, ordered, shrunk } from './baseline.js';
import { blockFor, blockIn, START, withBlock } from './block.js';
import { examine, RULES } from './find.js';
import { fix } from './fix.js';
const say = (text = '') => process.stdout.write(`${text}\n`);
function fail(text) {
    process.stderr.write(`ioiti-ui: ${text}\n`);
    process.exit(2);
}
const USAGE = [
    'npx ioiti-ui guide [file] [--check]: the guide for the application\'s agents, written into its AGENTS.md',
    'npx ioiti-ui doctor [paths…] [--check] [--update-baseline] [--json]: what the application wrote by hand that the package has',
    'npx ioiti-ui doctor [paths…] --fix [--dry-run]: its hand-written tables and grids of tiles written as the components, no class moving',
].join('\n');
const [command, ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((argument) => argument.startsWith('--')));
const given = rest.filter((argument) => !argument.startsWith('--'));
const takes = (allowed, what) => {
    for (const flag of flags)
        if (!allowed.includes(flag))
            fail(`${flag}? ${what}`);
};
const posix = (path) => path.split(sep).join('/');
/** The package this command is of: two folders up from dist/doctor/. */
const OWN = fileURLToPath(new URL('../..', import.meta.url)).replace(/[/\\]$/, '');
/**
 * The package as the application names it: `node_modules/ioiti-ui` of the folder the command runs in, where it is
 * (a `file:` link stays a path of the application), the command's own otherwise.
 */
function packageFolder() {
    const local = join(process.cwd(), 'node_modules', 'ioiti-ui');
    return existsSync(join(local, 'dist', 'guide', 'block.md')) ? local : OWN;
}
function guide() {
    takes(['--check'], 'guide takes --check and a file');
    if (given.length > 1)
        fail(`one file at a time: ${given.join(', ')}`);
    const file = resolve(given[0] ?? 'AGENTS.md');
    const name = relative(process.cwd(), file) || file;
    let words;
    try {
        words = readFileSync(join(OWN, 'dist', 'guide', 'block.md'), 'utf8');
    }
    catch {
        return fail('its guide is not built (dist/guide/block.md): npm run build, in the package');
    }
    const from = (folder) => posix(relative(dirname(file), folder) || '.');
    const pack = packageFolder();
    const block = blockFor(words, { guide: from(join(pack, 'dist', 'guide')), package: from(pack) });
    const text = existsSync(file) ? readFileSync(file, 'utf8') : undefined;
    const held = text === undefined ? undefined : blockIn(text);
    if (text !== undefined && held === undefined && text.includes(START)) {
        fail(`${name}: the block starts and does not end (its last mark is gone): take what is left of it out, then again`);
    }
    if (held === block) {
        say(`${name} holds the guide of the ioiti-ui installed.`);
        return;
    }
    const again = `npx ioiti-ui guide${given[0] ? ` ${given[0]}` : ''}`;
    if (flags.has('--check')) {
        say(text === undefined
            ? `${name}: no such file. ${again} writes it, with the guide.`
            : held === undefined
                ? `${name} holds no guide of ioiti-ui. ${again} writes it there.`
                : `${name} holds the guide of another version of ioiti-ui. ${again} writes today's.`);
        process.exit(1);
    }
    writeFileSync(file, withBlock(text, block));
    say(text === undefined
        ? `${name} written, with the guide of the ioiti-ui installed.`
        : held === undefined
            ? `${name}: the guide of the ioiti-ui installed written at its end.`
            : `${name}: the guide written again, as the ioiti-ui installed says it.`);
}
const BASELINE = 'ioiti-doctor.json';
const ABOUT = 'What this application wrote by hand that ioiti-ui has, as `npx ioiti-ui doctor --update-baseline` counted it: `doctor --check` lets no more in, and it only shrinks.';
/** A test's markup is no page: what it draws by hand, it draws to test something. */
const TEST = /(?:\.(?:test|spec)\.[cm]?[jt]sx?$)|(?:^|[/\\])__tests__[/\\]/;
const counted = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
function doctor() {
    takes(['--check', '--update-baseline', '--json', '--fix', '--dry-run'], 'doctor takes --check, --update-baseline, --json, or --fix (with --dry-run), and paths');
    const fixing = flags.has('--fix');
    if (fixing && flags.size > (flags.has('--dry-run') ? 2 : 1))
        fail('--fix goes alone, or with --dry-run: then doctor again, to see what is left');
    if (flags.has('--dry-run') && !fixing)
        fail('--dry-run goes with --fix: doctor alone changes nothing');
    const paths = (given.length ? given : ['src']).map((path) => resolve(path));
    // The application's TypeScript, the one its code is written for.
    let ts;
    try {
        ts = createRequire(join(process.cwd(), 'package.json'))('typescript');
    }
    catch {
        return fail('it reads your code with your project\'s TypeScript, which is not installed here: npm install --save-dev typescript, then again');
    }
    const under = (path) => filesUnder(path, (missing) => fail(`${relative(process.cwd(), missing) || missing}: no such file or folder`));
    if (fixing) {
        const dryRun = flags.has('--dry-run');
        let rewritten = 0;
        let left = 0;
        for (const path of [...new Set(paths.flatMap(under))]) {
            if (TEST.test(path))
                continue;
            const source = readFileSync(path, 'utf8');
            const { output, changes, notes } = fix(ts, path, source);
            if (!changes.length && !notes.length)
                continue;
            const name = posix(relative(process.cwd(), path));
            say(name);
            for (const change of changes)
                say(`  ${name}:${change.line}  ${change.text}`);
            for (const note of notes)
                say(`  ${name}:${note.line}  ${note.text}`);
            if (output !== source) {
                rewritten += 1;
                if (!dryRun)
                    writeFileSync(path, output);
            }
            left += notes.length;
        }
        say();
        say(rewritten
            ? `${dryRun ? 'Would rewrite' : 'Rewrote'} ${counted(rewritten, 'file')}; ${left ? `${counted(left, 'place')} left by hand, above` : 'nothing left by hand'}.`
            : `Nothing to rewrite${left ? `; ${counted(left, 'place')} left by hand, above` : ''}.`);
        return;
    }
    const read = [];
    for (const path of [...new Set(paths.flatMap(under))]) {
        if (TEST.test(path))
            continue;
        const findings = examine(ts, path, readFileSync(path, 'utf8'));
        if (findings.length)
            read.push({ file: posix(relative(process.cwd(), path)), findings });
    }
    const today = {};
    const totals = new Map();
    const fixable = new Map();
    for (const { file, findings } of read) {
        for (const finding of findings) {
            totals.set(finding.rule, (totals.get(finding.rule) ?? 0) + 1);
            if (finding.fixable)
                fixable.set(finding.rule, (fixable.get(finding.rule) ?? 0) + 1);
            if (RULES[finding.rule].kind === 'drift') {
                const files = (today[finding.rule] ??= {});
                files[file] = (files[file] ?? 0) + 1;
            }
        }
    }
    const baselineFile = join(process.cwd(), BASELINE);
    let baseline;
    if (existsSync(baselineFile)) {
        try {
            baseline = JSON.parse(readFileSync(baselineFile, 'utf8')).drift ?? {};
        }
        catch {
            return fail(`${BASELINE} is not JSON that can be read: mend it, or take it away and --update-baseline`);
        }
    }
    const { above, below } = compare(today, baseline ?? {});
    if (flags.has('--json')) {
        say(JSON.stringify({ findings: read.flatMap(({ file, findings }) => findings.map((finding) => ({ file, kind: RULES[finding.rule].kind, ...finding }))), drift: ordered(today), above, below }, null, 2));
    }
    else {
        for (const { file, findings } of read) {
            say(file);
            for (const finding of findings)
                say(`  ${file}:${finding.line}  ${finding.rule}${RULES[finding.rule].kind === 'advice' ? ' (advice)' : ''}  ${finding.text}`);
        }
        const guideAt = posix(relative(process.cwd(), join(packageFolder(), 'dist', 'guide')) || '.');
        const sum = (kind) => Object.keys(RULES)
            .filter((rule) => RULES[rule].kind === kind && totals.has(rule))
            .map((rule) => `${totals.get(rule)} ${rule}${fixable.get(rule) ? ` (${fixable.get(rule)} that --fix rewrites)` : ''}`);
        const drift = sum('drift');
        const advice = sum('advice');
        if (read.length)
            say();
        say(drift.length ? `Drift, what the package has and this wrote by hand: ${drift.join(', ')}.` : 'No drift: nothing written by hand that the package has.');
        if (advice.length)
            say(`Advice, what may be the package's: ${advice.join(', ')}.`);
        for (const rule of Object.keys(RULES))
            if (totals.has(rule))
                say(`  ${rule}: ${RULES[rule].finds}. Read ${guideAt}/${RULES[rule].read}`);
    }
    if (flags.has('--update-baseline')) {
        const next = baseline ? shrunk(today, baseline) : ordered(today);
        writeFileSync(baselineFile, `${JSON.stringify({ about: ABOUT, drift: next }, null, 2)}\n`);
        if (!flags.has('--json')) {
            say(baseline ? `${BASELINE} brought down to what is left.` : `${BASELINE} written: what is there today is held, and nothing more is let in.`);
            if (baseline && above.length)
                say(`It takes nothing in: ${counted(above.length, 'place')} above it still.`);
        }
        if (baseline && above.length && flags.has('--check'))
            process.exit(1);
        return;
    }
    if (!flags.has('--json')) {
        if (baseline && above.length) {
            say(`Above ${BASELINE} (new since it was written):`);
            for (const { rule, file, count, kept } of above)
                say(`  ${file}: ${counted(count, rule, rule)}, where it holds ${kept}`);
        }
        if (baseline && below.length)
            say(`${BASELINE} holds more than there is in ${counted(below.length, 'place')}: npx ioiti-ui doctor --update-baseline brings it down.`);
        if (!baseline && Object.keys(today).length)
            say(`To hold it there while it is brought down: npx ioiti-ui doctor --update-baseline, then doctor --check in CI.`);
    }
    if (flags.has('--check') && (above.length || (baseline && below.length)))
        process.exit(1);
}
if (command === 'guide')
    guide();
else if (command === 'doctor')
    doctor();
else if (!command || command === '--help')
    say(USAGE);
else
    fail(`${command}?\n${USAGE}`);
