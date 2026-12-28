// The files of an application a command reads: its code under the paths it is given, the folders nobody writes left out.
import { readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
const CODE = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']);
const SKIPPED = new Set(['node_modules', 'dist', 'build', 'coverage', '.git', '.vite', '.next', '.turbo']);
/**
 * The code under a path, in order: a file itself, a folder's files and its folders'. `missing` says a path that is not
 * there, and ends the command.
 */
export function filesUnder(path, missing) {
    let stats;
    try {
        stats = statSync(path);
    }
    catch {
        return missing(path);
    }
    if (stats.isFile())
        return CODE.has(extname(path)) && !path.endsWith('.d.ts') ? [path] : [];
    return readdirSync(path)
        .filter((name) => !SKIPPED.has(name))
        .sort()
        .flatMap((name) => filesUnder(join(path, name), missing));
}
