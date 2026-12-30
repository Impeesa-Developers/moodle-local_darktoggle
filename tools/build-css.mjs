// This file is part of local_darktoggle, a plugin for Moodle - https://moodle.org/
// Copyright 2026 Impeesa Developers <https://github.com/Impeesa-Developers>. GNU GPL v3 or later.
//
// Generates dark.css from the compiled stylesheet of a stock Boost theme:
//
//     node tools/build-css.mjs boost.css
//
// Most of Boost's colours are literals, so they cannot be changed through custom properties. This reads every colour
// declaration and writes its dark counterpart. Declarations which need no change are written too: every rule gains the
// same extra specificity, so the original cascade only survives if all the competing rules move together.

import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = process.argv[2];
if (!source) {
    console.error('Usage: node tools/build-css.mjs <compiled boost css>');
    process.exit(2);
}

const PAGE = '#1d2125', PANEL = '#292e33', RAISED = '#343a40', LINE = '#495057';
const TEXT = '#dee2e6', MUTED = '#adb5bd';
const ROOT = '[data-bs-theme="dark"]';

// Rules left alone: the editor and the media player bring their own look, and print is always light.
const SKIP = /\.tox\b|\.mce|\.video-js|\.vjs-|\.yui|\.atto_|\[data-bs-theme|\.navbar-dark|\.table-dark|\.path-admin-tool-usertours-print|::selection/;

/** Position of the next character of `set` outside strings, parentheses and comments. */
function find(css, i, set) {
    let depth = 0;
    for (; i < css.length; i++) {
        const c = css[i];
        if (c === '\\') {
            i++;
        } else if (c === '"' || c === "'") {
            for (i++; i < css.length && css[i] !== c; i++) {
                if (css[i] === '\\') {
                    i++;
                }
            }
        } else if (c === '/' && css[i + 1] === '*') {
            i = css.indexOf('*/', i) + 1;
        } else if (c === '(') {
            depth++;
        } else if (c === ')') {
            depth--;
        } else if (depth === 0 && set.includes(c)) {
            return i;
        }
    }
    return -1;
}

function split(text, separator) {
    const parts = [];
    let from = 0;
    for (let at; (at = find(text, from, separator)) !== -1; from = at + 1) {
        parts.push(text.slice(from, at).trim());
    }
    parts.push(text.slice(from).trim());
    return parts.filter(Boolean);
}

function parse(css) {
    const nodes = [];
    for (let i = 0; i < css.length;) {
        const at = find(css, i, '{;');
        if (at === -1) {
            break;
        }
        const head = css.slice(i, at).replace(/\/\*[\s\S]*?\*\//g, '').trim();
        if (css[at] === ';') {
            i = at + 1;
            continue;
        }
        let depth = 1, end = at + 1;
        while (depth) {
            end = find(css, end, '{}');
            if (end === -1) {
                throw new Error('Unbalanced braces near: ' + head.slice(0, 80));
            }
            depth += css[end++] === '{' ? 1 : -1;
        }
        nodes.push({head, body: css.slice(at + 1, end - 1)});
        i = end;
    }
    return nodes;
}

// Colours.
const COLOUR = /url\([^)]*\)|#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|\b(?:white|black)\b(?![-(])/gi;

function read(text) {
    text = text.toLowerCase();
    if (text === 'white') {
        return [255, 255, 255, 1];
    }
    if (text === 'black') {
        return [0, 0, 0, 1];
    }
    if (text[0] === '#') {
        let h = text.slice(1);
        if (h.length < 5) {
            h = [...h].map((c) => c + c).join('');
        }
        const n = h.match(/../g).map((x) => parseInt(x, 16));
        return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1];
    }
    const n = text.match(/[\d.]+%?/g);
    if (!n || n.length < 3 || /var|calc/.test(text)) {
        return null;
    }
    const v = n.map((x) => x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x));
    return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1];
}

const hex = (c) => '#' + c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
const light = ([r, g, b]) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
const chroma = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);
const neutral = (c) => chroma(c) <= 32;
const luminance = (c) => c.slice(0, 3).map((x) => x / 255).map((x) => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
    .reduce((sum, x, i) => sum + x * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + .05) / (y + .05);
};
const mix = (a, b, k) => a.slice(0, 3).map((x, i) => x * (1 - k) + b[i] * k);

// The brand colour and its shades follow the one chosen in the site.
const BRAND = {
    '#0f6cbf': 'var(--bs-primary)',
    '#0d5ca1': 'color-mix(in srgb, var(--bs-primary) 85%, #000)',
    '#0d5ca2': 'color-mix(in srgb, var(--bs-primary) 85%, #000)',
    '#0c5699': 'color-mix(in srgb, var(--bs-primary) 80%, #000)',
    '#0b518f': 'color-mix(in srgb, var(--bs-primary) 75%, #000)',
};
const BRANDTEXT = 'color-mix(in srgb, var(--bs-primary) 45%, #fff)';

function kind(property) {
    if (/shadow|-rgb$|opacity|image|filter|gradient/.test(property)) {
        return null;
    }
    if (/^background(-color)?$/.test(property) || /^--.*bg$/.test(property)) {
        return 'bg';
    }
    if (/^border/.test(property) && !/radius|width|style|spacing|collapse/.test(property) || /^--.*border-color$/.test(property)) {
        return 'border';
    }
    if (property === 'color' || /^--.*-color$/.test(property)) {
        return 'text';
    }
    return null;
}

const solid = (c) => c[3] >= .5 && !neutral(c) && light(c) < .82;

function dark(c, type, selector, filled) {
    const [r, g, b, a] = c, L = light(c);
    if (a === 0) {
        return null;
    }
    if (type === 'bg') {
        if (a < .5 && L < .3) {
            return `rgba(255, 255, 255, ${a})`;
        }
        if (neutral(c)) {
            if (L < .72) {
                return null;
            }
            const live = /:hover|:focus|:active|\.active|\.selected|\[aria-selected/.test(selector);
            const to = L >= .95 ? (live ? RAISED : PANEL) : L >= .885 ? RAISED : LINE;
            return a < 1 ? `rgba(${read(to).slice(0, 3).join(', ')}, ${a})` : to;
        }
        return L >= .82 ? hex(mix(mix([r, g, b], [0, 0, 0], .72), read(PAGE), .25)) : null;
    }
    if (type === 'border') {
        if (a < 1 && L < .3) {
            return `rgba(255, 255, 255, ${Math.max(a, .15)})`;
        }
        if (neutral(c)) {
            return L >= .72 ? LINE : null;
        }
        return L >= .82 ? hex(mix([r, g, b], [0, 0, 0], .55)) : null;
    }
    // Text on a filled colour keeps the pairing chosen by the theme.
    if (filled || L > .8) {
        return null;
    }
    if (neutral(c)) {
        return a < 1 ? `rgba(222, 226, 230, ${Math.max(a, .6)})` : L < .3 ? TEXT : MUTED;
    }
    if (BRAND[hex(c)]) {
        return BRANDTEXT;
    }
    let out = [r, g, b];
    for (let k = .05; contrast(out, read(RAISED)) < 4.6 && k <= 1; k += .05) {
        out = mix([r, g, b], [255, 255, 255], k);
    }
    return hex(out);
}

let changed = 0;

function rule({head, body}) {
    if (SKIP.test(head) || /:root|^\d|^(from|to)\b/.test(head)) {
        return '';
    }
    const declarations = split(body, ';').map((d) => {
        const at = d.indexOf(':');
        return [d.slice(0, at).trim(), d.slice(at + 1).trim()];
    }).filter(([p]) => kind(p));
    const colours = (v) => (v.match(COLOUR) || []).filter((x) => !/^url/i.test(x)).map(read).filter(Boolean);
    const filled = declarations.some(([p, v]) => kind(p) === 'bg' && colours(v).some(solid));
    const out = [];
    for (const [p, v] of declarations) {
        // Anything with an address belongs to one site or to an icon.
        if (/url\(/i.test(v)) {
            continue;
        }
        const value = v.replace(COLOUR, (x) => {
            const c = read(x);
            if (!c) {
                return x;
            }
            const to = dark(c, kind(p), head, filled);
            if (to) {
                changed++;
            }
            return to || BRAND[hex(c)] && c[3] === 1 && BRAND[hex(c)] || x;
        });
        out.push(`${p}:${value}`);
    }
    if (!out.length) {
        return '';
    }
    const selectors = split(head, ',').map((s) => /^html\b/.test(s) ? s.replace(/^html/, 'html' + ROOT) : `${ROOT} ${s}`);
    return `${selectors.join(',')}{${out.join(';')}}\n`;
}

function block(nodes) {
    return nodes.map((node) => {
        if (/^@(media|supports)/.test(node.head)) {
            const inner = /\bprint\b/.test(node.head) ? '' : block(parse(node.body));
            return inner && `${node.head}{\n${inner}}\n`;
        }
        return node.head[0] === '@' ? '' : rule(node);
    }).join('');
}

const css = block(parse(readFileSync(source, 'utf8')));
const base = readFileSync(join(here, 'base.css'), 'utf8');
const banner = `/* local_darktoggle - dark colours for Boost. GENERATED by tools/build-css.mjs: change tools/base.css instead.
 * Copyright 2026 Impeesa Developers (https://github.com/Impeesa-Developers). Derived from Moodle's Boost theme. GNU GPL v3 or later. */\n`;
const all = `${banner}@media screen{\n${css}\n${base}}\n`;
writeFileSync(join(here, '..', 'dark.css'), all);
console.log(`${changed} colours changed, ${Math.round(all.length / 1024)} KB`);
