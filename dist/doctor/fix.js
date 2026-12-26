import { applied } from '../codemod/edits.js';
import { parse } from './find.js';
import { isElement, openingOf, tagOf } from './jsx.js';
import { columnsOf, filterBarOf } from './layout.js';
import { gridOf, shapeOf } from './table.js';
const BY_HAND = /ioiti-ui:\s*by hand/;
const TABLE_PARTS = ['Table', 'TableHead', 'TableBody', 'TableFoot', 'TableRow', 'TableHeaderCell', 'TableCell'];
/** The file `fileName`, whose text is `source`, read with `ts`: its hand-written tables and grids of tiles as the package's. */
export function fix(ts, fileName, source) {
    const file = parse(ts, fileName, source);
    const lines = source.split('\n');
    const edits = [];
    const changes = [];
    const notes = [];
    const lineOf = (node) => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
    const edit = (start, end, text) => edits.push({ start, end, text });
    const byHand = (node) => BY_HAND.test(lines[lineOf(node) - 1] ?? '') || BY_HAND.test(lines[lineOf(node) - 2] ?? '');
    // What the file names: the package's components it imports (by the name it gives each), and every other name it
    // binds at its top, which a component's name must not be.
    const fromPackage = new Map();
    const taken = new Set();
    let packageImport;
    let lastImport;
    for (const statement of file.statements) {
        if (ts.isImportDeclaration(statement)) {
            lastImport = statement;
            const from = ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : '';
            const clause = statement.importClause;
            const bindings = clause?.namedBindings;
            if (from === 'ioiti-ui' && bindings && ts.isNamedImports(bindings)) {
                if (!clause?.isTypeOnly)
                    packageImport ??= bindings;
                for (const element of bindings.elements) {
                    if (clause?.isTypeOnly || element.isTypeOnly)
                        taken.add(element.name.text);
                    else
                        fromPackage.set((element.propertyName ?? element.name).text, element.name.text);
                }
                continue;
            }
            if (clause?.name)
                taken.add(clause.name.text);
            if (bindings && ts.isNamespaceImport(bindings))
                taken.add(bindings.name.text);
            if (bindings && ts.isNamedImports(bindings))
                for (const element of bindings.elements)
                    taken.add(element.name.text);
        }
        else if (ts.isVariableStatement(statement)) {
            for (const declaration of statement.declarationList.declarations)
                if (ts.isIdentifier(declaration.name))
                    taken.add(declaration.name.text);
        }
        else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)) &&
            statement.name) {
            taken.add(statement.name.text);
        }
    }
    // A name of the package the file gives another meaning to (a `Table` of its own): what would be it stays by hand.
    const elsewhere = (names) => names.find((name) => !fromPackage.has(name) && taken.has(name));
    const needed = new Set();
    /** The name the file writes a component by: its own for it where it imports it under one, and it is imported otherwise. */
    const named = (component) => {
        const local = fromPackage.get(component);
        if (!local)
            needed.add(component);
        return local ?? component;
    };
    /** An element's tag written as a component, with the props it gains. */
    const retag = (element, component, props) => {
        const name = named(component);
        const opening = openingOf(ts, element);
        edit(opening.tagName.getStart(file), opening.tagName.end, [name, ...props].join(' '));
        if (ts.isJsxElement(element))
            edit(element.closingElement.tagName.getStart(file), element.closingElement.tagName.end, name);
    };
    /** Its classes written again: what is left of them, or nothing. */
    const reclass = (classes) => {
        if (classes.kind === 'words') {
            if (classes.className)
                edit(classes.attribute.getStart(file), classes.attribute.end, `className="${classes.className}"`);
            else
                edit(classes.attribute.pos, classes.attribute.end, '');
        }
        else if (classes.kind === 'call') {
            const quote = source[classes.first.getStart(file)] === '"' ? '"' : "'";
            const next = classes.call.arguments[1];
            if (classes.className)
                edit(classes.first.getStart(file), classes.first.end, `${quote}${classes.className}${quote}`);
            else if (next)
                edit(classes.first.getStart(file), next.getStart(file), '');
            else
                edit(classes.attribute.pos, classes.attribute.end, '');
        }
    };
    const lineStart = (position) => source.lastIndexOf('\n', position - 1) + 1;
    const lineEnd = (position) => {
        const end = source.indexOf('\n', position);
        return end < 0 ? source.length : end;
    };
    /** A tag taken out: with its line where it stands alone on it. */
    const takeOut = (start, end) => {
        const alone = !source.slice(lineStart(start), start).trim() && !source.slice(end, lineEnd(end)).trim();
        if (alone)
            edit(lineStart(start), Math.min(lineEnd(end) + 1, source.length), '');
        else
            edit(start, end, '');
    };
    /** The frame gone, what it held is one step less far from the margin: each of its lines, but those inside a text. */
    const dedent = (frame, held) => {
        const column = (node) => node.getStart(file) - lineStart(node.getStart(file));
        const first = held.getStart(file);
        if (source.slice(lineStart(first), first).trim() || source.slice(lineStart(frame.getStart(file)), frame.getStart(file)).trim())
            return;
        const step = column(held) - column(frame);
        if (step <= 0)
            return;
        const texts = [];
        const collect = (node) => {
            if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node))
                texts.push([node.getStart(file), node.end]);
            else
                ts.forEachChild(node, collect);
        };
        collect(held);
        for (let start = lineStart(first); start < held.end; start = lineEnd(start) + 1) {
            const inText = texts.some(([from, to]) => start > from && start < to);
            if (!inText && /^[ \t]*$/.test(source.slice(start, start + step)) && source.slice(start, start + step).length === step)
                edit(start, start + step, '');
        }
    };
    const rewriteTable = (shape) => {
        const density = shape.density ?? 'regular';
        for (const part of shape.parts) {
            const props = [...part.props];
            if (part.component === 'Table' && shape.frame?.wrapperClassName)
                props.push(`wrapperClassName="${shape.frame.wrapperClassName}"`);
            retag(part.element, part.component, props);
            reclass(part.classes);
        }
        if (shape.frame) {
            const frame = shape.frame.element;
            takeOut(frame.openingElement.getStart(file), frame.openingElement.end);
            takeOut(frame.closingElement.getStart(file), frame.closingElement.end);
            dedent(frame, shape.table);
        }
        const kept = shape.parts.filter((part) => 'className' in part.classes && part.classes.className).length;
        changes.push({
            line: lineOf(shape.table),
            text: `a table written by hand is a Table${density === 'regular' ? '' : ` (density="${density}")`}${shape.frame ? ', its frame the Table\'s own' : ''}${kept ? `; ${kept} of its parts keep${kept === 1 ? 's' : ''} classes of ${kept === 1 ? 'its' : 'their'} own` : ''}`,
        });
    };
    const tableTaken = elsewhere(TABLE_PARTS);
    const gridTaken = elsewhere(['KpiGrid']);
    const barTaken = elsewhere(['FilterBar']);
    const columnsTaken = elsewhere(['Columns']);
    /** The attributes it is given but its classes: taken off, the component writing them from its props. */
    const takeOffAttributes = (element, names) => {
        for (const property of openingOf(ts, element).attributes.properties) {
            if (ts.isJsxAttribute(property) && names.includes(property.name.getText(file)))
                edit(property.pos, property.end, '');
        }
    };
    const visit = (node) => {
        if (isElement(ts, node) && !byHand(node)) {
            if (tagOf(ts, node, file) === 'table') {
                const shape = shapeOf(ts, file, node);
                if (tableTaken)
                    notes.push({ line: lineOf(node), text: `a table left by hand: ${tableTaken} names something else in this file` });
                else if (shape.blocked.length)
                    notes.push({ line: lineOf(node), text: `a table left by hand: ${shape.blocked[0]}` });
                else
                    rewriteTable(shape);
            }
            const grid = gridOf(ts, file, node);
            if (grid) {
                if (gridTaken)
                    notes.push({ line: lineOf(node), text: 'a grid of tiles left by hand: KpiGrid names something else in this file' });
                else if (grid.blocked.length)
                    notes.push({ line: lineOf(node), text: `a grid of tiles left by hand: ${grid.blocked[0]}` });
                else {
                    const classes = openingOf(ts, node).attributes.properties.find((property) => ts.isJsxAttribute(property));
                    retag(node, 'KpiGrid', grid.columns === 4 ? [] : [`columns={${grid.columns}}`]);
                    if (classes)
                        reclass({ kind: 'words', attribute: classes, className: grid.className });
                    changes.push({ line: lineOf(node), text: `a grid written by hand is a KpiGrid${grid.columns === 4 ? '' : ` (columns={${grid.columns}})`}` });
                }
            }
            const bar = filterBarOf(ts, file, node);
            if (bar) {
                if (barTaken)
                    notes.push({ line: lineOf(node), text: 'a bar of controls left by hand: FilterBar names something else in this file' });
                else if (bar.blocked.length)
                    notes.push({ line: lineOf(node), text: `a bar of controls left by hand: ${bar.blocked[0]}` });
                else {
                    const classes = openingOf(ts, node).attributes.properties.find((property) => ts.isJsxAttribute(property) && property.name.getText(file) === 'className');
                    takeOffAttributes(node, ['role', 'aria-label']);
                    retag(node, 'FilterBar', [...(bar.align === 'end' ? ['align="end"'] : []), ...(bar.label === undefined ? [] : [`label="${bar.label}"`])]);
                    if (classes)
                        reclass({ kind: 'words', attribute: classes, className: bar.className });
                    changes.push({ line: lineOf(node), text: `a bar of controls written by hand is a FilterBar${bar.align === 'end' ? ' (align="end")' : ''}` });
                }
            }
            const columns = columnsOf(ts, file, node);
            if (columns) {
                if (columnsTaken)
                    notes.push({ line: lineOf(node), text: 'parts side by side left by hand: Columns names something else in this file' });
                else if (columns.blocked.length)
                    notes.push({ line: lineOf(node), text: `parts side by side left by hand: ${columns.blocked[0]}` });
                else {
                    const classes = openingOf(ts, node).attributes.properties.find((property) => ts.isJsxAttribute(property) && property.name.getText(file) === 'className');
                    const props = [
                        ...(columns.layout === 'halves' ? [] : [`layout="${columns.layout}"`]),
                        ...(columns.from === 'lg' ? [] : [`from="${columns.from}"`]),
                        ...(columns.compact ? ['density="compact"'] : []),
                    ];
                    retag(node, 'Columns', props);
                    if (classes)
                        reclass({ kind: 'words', attribute: classes, className: columns.className });
                    changes.push({ line: lineOf(node), text: `parts side by side written by hand are Columns${props.length ? ` (${props.join(' ')})` : ''}` });
                }
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(file);
    // The components written, imported: among those the file imports from the package already, in their order where
    // they have one, or on a line of their own after its imports.
    if (needed.size) {
        const added = [...needed];
        if (packageImport) {
            const key = (text) => text.replace(/^type\s+/, '').toLowerCase();
            const before = packageImport.elements.map((element) => element.getText(file));
            const sorted = before.every((text, index) => index === 0 || key(before[index - 1] ?? '') <= key(text));
            const names = sorted ? [...before, ...added].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)) : [...before, ...added];
            const text = packageImport.getText(file);
            if (text.includes('\n')) {
                const firstElement = packageImport.elements[0];
                const indent = firstElement ? source.slice(lineStart(firstElement.getStart(file)), firstElement.getStart(file)) : '  ';
                edit(packageImport.getStart(file), packageImport.end, `{\n${names.map((name) => `${indent}${name},`).join('\n')}\n}`);
            }
            else {
                edit(packageImport.getStart(file), packageImport.end, `{ ${names.join(', ')} }`);
            }
        }
        else {
            const model = lastImport?.getText(file) ?? '';
            const quote = model.includes('"') && !model.includes("'") ? '"' : "'";
            const line = `import { ${added.sort().join(', ')} } from ${quote}ioiti-ui${quote}${model.trimEnd().endsWith(';') ? ';' : ''}\n`;
            const at = lastImport ? Math.min(lineEnd(lastImport.end) + 1, source.length) : 0;
            // The file's first import stands apart from what follows it.
            edit(at, at, !lastImport ? `${line}\n` : at === source.length && !source.endsWith('\n') ? `\n${line}` : line);
        }
    }
    return { output: applied(source, edits), changes: changes.sort((a, b) => a.line - b.line), notes: notes.sort((a, b) => a.line - b.line) };
}
