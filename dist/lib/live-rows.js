// What a live list does as its rows change (src/components/live-rows.tsx draws it): which rows are news, which are on their
// way out, and whether the change is made at once, its rows no news. Pure, but for the glide at the end, which reads and
// moves the rows drawn.
import { isValidElement } from 'react';
import { timing } from './motion-timing.js';
import { motionTransitions } from './motion-tokens.js';
const HERE = { news: false, leaving: false };
const NEWS = { news: true, leaving: false };
const BACK = { news: false, leaving: false, back: true };
const LEAVING = { news: false, leaving: true };
const isList = (children) => typeof children === 'object' && children !== null && Symbol.iterator in children;
/** The rows given, each with its key, or its place where it has none; those of a list beside others are kept apart. */
function rowsOf(children, within = '') {
    return [...(isList(children) ? children : [children])].flatMap((child, at) => {
        if (isValidElement(child))
            return [{ key: `${within}${child.key ?? `.${at}`}`, child, place: HERE }];
        return isList(child) ? rowsOf(child, `${within}${at}:`) : [];
    });
}
const keysOf = (rows) => new Set(rows.map((row) => row.key));
/** A list as it is first drawn: no row of it is news. */
export function firstRows(given) {
    return { ...given, rows: rowsOf(given.children), moved: false, awaited: false };
}
/**
 * Of the rows that came, those that were in the list, out of sight: on another page of it, or past the end of one cut
 * short, which they fill as a row above goes. Where it is the first ones that went, what comes at the end is new: the list
 * is a window that moves on, the last lines of a journal (but for a server's page, whose end the next page fills).
 */
function outOfSight(came, now, there, before) {
    if (before.among)
        return keysOf(came.filter((row) => before.among?.has(row.key)));
    const [stay, coming] = [keysOf(now), keysOf(came)];
    const went = there.filter((row) => !stay.has(row.key));
    const fills = came.length <= went.length && now.slice(now.length - came.length).every((row) => coming.has(row.key));
    const movesOn = !before.server && went.every((row, at) => row === there[at]);
    return fills && !movesOn ? coming : new Set();
}
/** *rows*, with those of *before* that are on their way out kept where they were. */
function withLeaving(rows, before, leaves) {
    const drawn = [...rows];
    before.forEach((row, at) => {
        if (leaves(row))
            drawn.splice(at, 0, { ...row, place: LEAVING });
    });
    return drawn;
}
/**
 * Whether what is drawn is of an answer to another question (the days, an account chosen beside it) than what was: the one
 * that an earlier answer stood in for, or one kept from before and shown again.
 */
export function answersAnother(given, before) {
    if (before.earlier && !given.earlier)
        return true;
    return given.at != null && before.at != null && given.at < before.at;
}
/** Its key as the application gave it, whatever list beside others it is in. */
const ownKey = (row) => String(row.child.key);
/**
 * Whether a change of a list is a removal or its undoing, and nothing else: what went was left out, or gave its room on the
 * page to the one that came back; what came did, or fills the room left.
 */
function byHand(came, went, given, before) {
    const { removal } = given;
    if (!removal || came.length + went.length === 0)
        return false;
    const theirs = went.some((row) => removal.hidden.has(ownKey(row))) || came.some((row) => ownKey(row) === removal.back);
    return (theirs &&
        went.every((row) => removal.hidden.has(ownKey(row)) || given.among?.has(row.key)) &&
        came.every((row) => ownKey(row) === removal.back || before.among?.has(row.key)));
}
/** The list once it is given again. */
export function nextRows(given, before) {
    const now = rowsOf(given.children);
    const there = rowsOf(before.children);
    const chosen = given.view !== before.view;
    const another = answersAnother(given, before);
    if (now.length === there.length && now.every((row, at) => row.key === there[at].key)) {
        // The same rows in the same order, whatever they say now.
        const said = new Map(now.map((row) => [row.key, row]));
        const answered = another || (before.busy && !given.busy);
        return {
            ...given,
            rows: before.rows.map((row) => (row.place.leaving ? row : (said.get(row.key) ?? row))),
            moved: false,
            awaited: given.asking || (chosen && given.server) || (before.awaited && !answered) || false,
        };
    }
    const [had, drawn, stay] = [keysOf(there), keysOf(before.rows), keysOf(now)];
    const came = now.filter((row) => !had.has(row.key));
    const awaited = given.asking ?? false;
    // Another list, where fewer than half of its rows were there; but one that takes the place of another, each alone, is
    // what comes to a list of one: the latest signal of the only market followed.
    const others = came.length * 2 > now.length && !(there.length === 1 && now.length === 1);
    // What the reader asked for, or another list.
    const hand = byHand(came, there.filter((row) => !stay.has(row.key)), given, before);
    if (chosen || (given.quiet ? !hand : !hand && (another || before.awaited || others)))
        return { ...given, rows: now, moved: false, awaited };
    const back = given.removal?.back;
    const returned = came.find((row) => back != null && ownKey(row) === back);
    if (returned) {
        // Undone: back in its place at once, the others making it room.
        const rows = now.map((row) => (row === returned ? { ...row, place: BACK } : row));
        return { ...given, rows, moved: true, awaited };
    }
    const seen = outOfSight(came, now, there, before);
    if (came.length > seen.size) {
        // One that comes takes the room of one that goes, at once: a list that shows the latest ten would be eleven rows long
        // for a moment, and push what is under it down and back. One that comes back before it has faded is there already.
        const rows = now.map((row) => (had.has(row.key) || seen.has(row.key) || drawn.has(row.key) ? row : { ...row, place: NEWS }));
        return { ...given, rows, moved: true, awaited };
    }
    // Nothing new: what goes fades first, its place kept, and what will fill it waits.
    const rows = withLeaving(now.filter((row) => !seen.has(row.key)), before.rows, (row) => !stay.has(row.key));
    return { ...given, rows, moved: true, awaited };
}
/** The list once the rows of *gone* have faded: those that stay close up, and what fills their room is drawn. */
export function closedUp(state, gone) {
    const rows = withLeaving(rowsOf(state.children), state.rows, (row) => row.place.leaving && !gone.has(row.key));
    return { rows, moved: true };
}
/** How long a row that leaves takes to fade, in milliseconds (motion.css, data-leaving; a test holds the two together). */
export const LEAVING_MS = timing(motionTransitions.easeExit).duration;
/** How far under the top of *list* each of its rows stands. What draws a row elsewhere meanwhile, a glide, is not counted. */
export function placesIn(list) {
    const places = new Map();
    for (const row of list.children) {
        if (!(row instanceof HTMLElement))
            continue;
        places.set(row, row.offsetParent === list ? row.offsetTop : row.offsetTop - list.offsetTop);
    }
    return places;
}
/**
 * Draws each row of *list* where it was, and lets it glide to where it is now. A glide is added to those under way: a row
 * that is moved again as it glides goes on from where it is seen. One that was not drawn and is no news (it fills the end)
 * comes with the row above it, as it fades in. Those out of the window before and after are left alone.
 */
export function glideFrom(list, before) {
    if (document.hidden || typeof list.animate !== 'function')
        return;
    const top = list.getBoundingClientRect().top;
    let moved = 0;
    for (const [row, now] of placesIn(list)) {
        const was = before.get(row);
        if (was !== undefined)
            moved = was - now;
        else if (row.hasAttribute('data-arrived'))
            continue;
        const seen = (place) => top + place < window.innerHeight && top + place + row.offsetHeight > 0;
        if (!seen(now + moved) && !seen(now))
            continue;
        const [from, to] = [`translateY(${moved}px)`, 'translateY(0)'];
        if (was === undefined)
            row.animate([{ transform: from, opacity: 0 }, { transform: to, opacity: 1 }], timing(motionTransitions.easeSoft));
        else if (Math.abs(moved) > 1)
            row.animate([{ transform: from }, { transform: to }], { ...timing(motionTransitions.easeSoft), composite: 'add' });
    }
}
