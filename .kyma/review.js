// Copied from Kyma (scripts/screen/review.js) by install-guard. Do not edit here: change it in Kyma and install again.
// Deterministic review of a Kyma screen: copy (the voice guide), accessibility, UX rules and
// design-system gaps. The design-review and ux-copy-check skills run this first, then add
// judgement on top. Every finding names the exact string or element and a concrete fix.
import { readFileSync, existsSync } from 'node:fs';
import { normalize } from './normalize.js';

/** Multi-word proper nouns from the voice guide's "Proper nouns:" line. */
export function properNouns(file = new URL('../../manifests/voice-guide.md', import.meta.url)) {
  if (!existsSync(file)) return [];
  const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith('Proper nouns:'));
  return line ? line.replace('Proper nouns:', '').split(',').map((s) => s.trim()).filter(Boolean) : [];
}
const PHRASES = properNouns().sort((a, b) => b.length - a.length);

const PROPER = new Set(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Kyma', 'Stride', 'Pulse', 'Ledger', 'Market', 'Notes', 'Athens', 'Berlin', 'Boston', 'Tokyo', 'Strava', 'I']);
const VAGUE = new Map([['submit', 'name what happens, e.g. "Save run"'], ['ok', 'name the action, e.g. "Got it" or "Save"'], ['okay', 'name the action'], ['yes', 'name the action being confirmed'], ['no', 'name what happens instead, e.g. "Keep editing"'], ['click here', 'describe the destination'], ['go', 'name the destination or action'], ['done', 'say what is finished, e.g. "Save run"']]);
const GENERIC_ERROR = /^(invalid( input| value| entry)?|error|wrong( format| value)?|something went wrong|required|not valid|bad input)\.?$/i;
const ABBREV = new Map([['avg', 'Average'], ['approx', 'About'], ['qty', 'Quantity'], ['pls', 'Please'], ['info', 'Details']]);
const SIZE_PX = { sm: 28, md: 36, lg: 44 }; // Kyma theme control sizes; Dense is smaller, Expressive larger

/** Every user-facing string on the screen, with its role and a readable location. */
export function collectCopy(screenIn) {
  const out = [];
  const add = (text, role, where) => { if (typeof text === 'string' && text.trim()) out.push({ text, role, where }); };
  function walk(n, path) {
    if (!n) return;
    if (n.type === 'stack') { for (const c of n.children ?? []) walk(c, n.name ? `${path} › ${n.name}` : path); return; }
    if (n.type === 'text') { add(n.text, n.as?.startsWith('h') ? 'heading' : n.as === 'label' ? 'label' : 'text', path); return; }
    if (n.type !== 'component') return;
    const p = n.props ?? {}, c = n.component, at = `${path} › ${c}`;
    switch (c) {
      case 'Button': add(p.children, 'button', at); break;
      case 'ActionRow': add(p.title, 'button', at); add(p.description, 'text', at); break;
      case 'IconButton': add(p.label, 'button', at); break;
      case 'Badge': add(p.children, 'badge', at); break;
      case 'Input': add(p.label, 'label', at); add(p.placeholder, 'placeholder', at); add(p.defaultValue, 'value', at); add(p.description, 'help', at); add(p.error, 'error', at); break;
      case 'Select': add(p.label, 'label', at); add(p.placeholder, 'placeholder', at); add(p.description, 'help', at); add(p.error, 'error', at); for (const o of p.options ?? []) add(o.label, 'option', at); break;
      case 'Checkbox': case 'Switch': add(p.label, 'label', at); add(p.description, 'help', at); break;
      case 'RadioGroup': add(p.label, 'label', at); for (const r of n.children ?? []) { add(r.props.label, 'option', at); add(r.props.description, 'help', at); } break;
      case 'Tabs': add(p.label, 'label', at); for (const t of n.children ?? []) add(t.props.children, 'tab', at); break;
      case 'Card': add(p.title, 'heading', at); add(p.description, 'text', at); add(p.body, 'text', at);
        for (const k of [p.actions, ...(p.badges ?? []), ...(p.footer ?? []), ...(n.children ?? [])]) if (k) walk(k, at); break;
      case 'FileDrop': add(p.label, 'label', at); add(p.description, 'help', at); add(p.error, 'error', at); add(p.buttonLabel, 'button', at); break;
      case 'SideNav': add(p.label, 'label', at); for (const k of [p.header, p.footer]) if (k) walk(k, at); for (const sec of p.sections ?? []) { add(sec.title, 'heading', at); for (const it of sec.items ?? []) { add(it.label, 'link', at); add(it.badge, 'badge', at); } } break;
      case 'Eclipse': add(p.label, 'label', at); for (const pt of p.points ?? []) { add(pt.label, 'button', at); add(pt.detail, 'text', at); } for (const k of n.children ?? []) walk(k, at); break;
      case 'Textarea': add(p.label, 'label', at); add(p.placeholder, 'placeholder', at); add(p.description, 'help', at); add(p.error, 'error', at); break;
      case 'StatTile': add(p.label, 'label', at); add(p.delta, 'text', at); if (p.chart) walk(p.chart, at); break;
      case 'Sparkline': add(p.label, 'description', at); break;
      case 'Progress': add(p.label, 'label', at); add(p.valueText, 'value', at); break;
      case 'EmptyState': add(p.title, 'heading', at); add(p.description, 'text', at); if (p.actions) walk(p.actions, at); break;
      case 'Menu': if (p.trigger) walk(p.trigger, at); for (const it of p.items ?? []) add(it.label, 'menu item', at); break;
      case 'Table': add(p.caption, 'caption', at);
        for (const col of p.columns ?? []) add(col.header, 'column header', at);
        for (const r of p.rows ?? []) for (const col of p.columns ?? []) { const v = r[col.key]; if (v && typeof v === 'object') walk(v, `${at} › ${r.id}`); else add(v, 'cell', `${at} › ${r.id}`); }
        break;
      default: break;
    }
  }
  walk(normalize(screenIn).root, screenIn.name);
  return out;
}

/** Title Case inside one sentence segment: two or more words, every later word capitalised. */
function isTitleCase(segment, proper = PROPER) {
  const words = segment.split(/\s+/).filter((w) => /^[A-Za-z][a-z'’_-]*$/.test(w) || /^[A-Z][A-Za-z'’_-]*$/.test(w));
  if (words.length < 2) return false;
  const later = words.slice(1).filter((w) => !proper.has(w) && !w.includes('_') && !/^[A-Z]{2,}$/.test(w));
  return later.length > 0 && later.every((w) => /^[A-Z]/.test(w));
}

const toSentenceCase = (s, proper = PROPER) => s.split(/(\s+)/).map((w, i) => (i === 0 || proper.has(w) || w.includes('_') || /^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase())).join('');

export function reviewCopy(screen) {
  return checkCopy(collectCopy(screen));
}

/**
 * The voice-guide rules on a list of { text, role, where }. Kyma screens use Kyma's guide;
 * a host codebase passes its own proper nouns (multi-word phrases and single words).
 */
export function checkCopy(items, { phrases = PHRASES, proper = PROPER } = {}) {
  const findings = [];
  const add = (f) => findings.push({ area: 'copy', ...f });
  phrases = [...phrases].sort((a, b) => b.length - a.length);
  for (const s of items) {
    if (['label', 'heading', 'button', 'tab', 'badge', 'option', 'menu item', 'column header', 'caption'].includes(s.role)) {
      // Proper nouns count as one capitalised word, so "Kyma Dense" is not Title Case.
      const masked = phrases.reduce((t, p) => t.split(p).join(p.replace(/\s+/g, '_')), s.text);
      const segs = masked.split(/\s*[·|—:]\s*/);
      if (segs.some((g) => isTitleCase(g, proper))) add({ rule: 'sentence-case', severity: 'warning', text: s.text, where: s.where,
        message: `"${s.text}" is in Title Case`, fix: `Use sentence case: "${segs.map((g) => (isTitleCase(g, proper) ? toSentenceCase(g, proper) : g)).join(' · ').replace(/_/g, ' ')}"` });
    }
    if (s.role === 'button' || s.role === 'menu item') {
      const v = VAGUE.get(s.text.trim().toLowerCase());
      if (v) add({ rule: 'vague-action', severity: 'warning', text: s.text, where: s.where, message: `Button "${s.text}" does not say what it does`, fix: `Buttons name their action: ${v}` });
    }
    if (s.role === 'error' && (GENERIC_ERROR.test(s.text.trim()) || s.text.trim().split(/\s+/).length < 4)) {
      add({ rule: 'error-message', severity: 'warning', text: s.text, where: s.where, message: `Error "${s.text}" does not say what went wrong or how to fix it`,
        fix: 'Say what is expected, without blame, e.g. "Enter the distance in kilometres, like 21.1"' });
    }
    if (['label', 'button', 'tab', 'heading', 'menu item', 'column header'].includes(s.role)) {
      for (const [ab, full] of ABBREV) if (new RegExp(`\\b${ab}\\b`, 'i').test(s.text)) add({ rule: 'abbreviation', severity: 'info', text: s.text, where: s.where, message: `"${s.text}" abbreviates "${ab}"`, fix: `Write it out: "${s.text.replace(new RegExp(`\\b${ab}\\b`, 'i'), full)}"` });
      if (/[.!]$/.test(s.text.trim()) && s.role !== 'heading') add({ rule: 'punctuation', severity: 'info', text: s.text, where: s.where, message: `"${s.text}" ends with punctuation`, fix: 'Labels, buttons and tabs take no full stop' });
    }
  }
  return findings;
}

function nestedIn(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => nestedIn(x, out));
  else if (v && typeof v === 'object') { if (v.type === 'component') out.push(v); else Object.values(v).forEach((x) => nestedIn(x, out)); }
  return out;
}

export function reviewA11y(screenIn) {
  const screen = normalize(screenIn);
  const findings = [];
  const add = (f) => findings.push({ area: 'accessibility', ...f });
  const headings = [];
  let primary = [];
  const controls = { sm: 0, md: 0, lg: 0 };
  function walk(n, path, inCard) {
    if (!n) return;
    if (n.type === 'stack') { for (const c of n.children ?? []) walk(c, n.name ? `${path} › ${n.name}` : path, inCard); return; }
    if (n.type === 'text' && n.as?.startsWith('h')) headings.push({ level: Number(n.as[1]), text: n.text, where: path });
    if (n.type !== 'component') return;
    const p = n.props ?? {}, at = `${path} › ${n.component}`;
    if (n.component === 'IconButton' && (!p.label || /^TODO/.test(p.label))) add({ rule: 'icon-button-label', severity: 'error', where: at, message: `IconButton (${p.icon?.$icon ?? 'icon'}) has no accessible name`, fix: 'Name the layer after the action, e.g. "Close" — it becomes aria-label and the tooltip' });
    if (['Input', 'Select', 'Textarea'].includes(n.component) && !p.label) {
      const named = !!p['aria-label'];
      const search = named && n.component === 'Input' && p.iconStart?.$icon === 'search';
      if (search) add({ rule: 'field-label', severity: 'warning', where: at, message: `Search field "${p['aria-label']}" is named only by aria-label`, fix: 'Fine for a toolbar search with a search icon; give it a visible label where searching is the main task of the page' });
      else if (named && n.component === 'Textarea' && p.variant === 'plain') { /* a document body: the page heading labels it */ }
      else add({ rule: 'field-label', severity: 'error', where: at, message: `${n.component} has no visible label`, fix: 'Add a label; placeholders disappear while typing and are not read reliably' });
    }
    if (n.component === 'Card' && p.title) headings.push({ level: 3, text: p.title, where: at, card: true });
    if (['Button', 'IconButton', 'Input', 'Select'].includes(n.component)) controls[p.size ?? 'md']++;
    if (n.component === 'Button' && (p.variant ?? 'primary') === 'primary' && !p.disabled) primary.push({ text: p.children, where: at });
    if (n.component === 'Card') {
      for (const k of [p.actions, ...(p.footer ?? []), ...(n.children ?? [])]) if (k) walk(k, at, true);
    } else {
      // Components inside other props: a menu trigger, a chart, an action, a table cell.
      for (const k of nestedIn(Object.values(p))) walk(k, at, true);
    }
  }
  walk(screen.root, screen.name, false);

  const page = headings.filter((h) => !h.card);
  if (!page.some((h) => h.level === 1)) add({ rule: 'page-heading', severity: 'warning', where: screen.name, message: 'The screen has no h1', fix: 'Name the title layer "… #h1" so it renders as the page heading' });
  for (let i = 1; i < page.length; i++) if (page[i].level > page[i - 1].level + 1) add({ rule: 'heading-order', severity: 'warning', where: page[i].where, message: `Heading "${page[i].text}" jumps from h${page[i - 1].level} to h${page[i].level}`, fix: `Use h${page[i - 1].level + 1}` });
  if (primary.length > 1) add({ area: 'ux', rule: 'one-primary', severity: 'warning', where: screen.name, message: `${primary.length} primary buttons compete: ${primary.map((b) => `"${b.text}"`).join(', ')}`, fix: 'Keep one primary action per view; make the others secondary or ghost' });
  const width = screen.frame?.width ?? 390;
  const small = Object.entries(controls).filter(([s, n]) => n && SIZE_PX[s] < 44);
  if (width <= 480 && small.length) {
    add({ rule: 'touch-target', severity: 'info', where: screen.name,
      message: `${small.map(([s, n]) => `${n} ${s} control${n > 1 ? 's' : ''} (${SIZE_PX[s]}px)`).join(', ')} on a ${width}px screen`,
      fix: 'They pass WCAG 2.2 AA (24px) but fall short of the 44px touch guideline; use size "lg" for primary mobile actions or the spacious density' });
  }
  return findings;
}

export function reviewSystem(screenIn, conversionWarnings = []) {
  const findings = [];
  (function walk(n, path) {
    if (!n) return;
    if (n.type === 'unknown') findings.push({ area: 'system', rule: 'gap', severity: 'warning', where: `${path} › ${n.name}`, message: `"${n.name}" (${n.figmaType}) has no Kyma equivalent`,
      fix: /divider|separator|rule/i.test(n.name) ? 'Swap it for the Kyma Divider component' : 'Propose a component or express it with Stack and Text' });
    for (const c of n.children ?? []) walk(c, n.name ? `${path} › ${n.name}` : path);
  })(normalize(screenIn).root, screenIn.name);
  for (const w of conversionWarnings.filter((x) => x.kind === 'unbound' || x.kind === 'structure')) {
    findings.push({ area: 'system', rule: w.kind, severity: 'warning', where: w.path, message: w.message, fix: w.kind === 'unbound' ? 'Bind the value to the Kyma variable it was snapped to' : 'Use an auto-layout frame' });
  }
  return findings;
}

const ORDER = { error: 0, warning: 1, info: 2 };
export function review(screen, { warnings = [], only } = {}) {
  const all = [
    ...(!only || only === 'copy' ? reviewCopy(screen) : []),
    ...(!only || only === 'a11y' ? reviewA11y(screen) : []),
    ...(!only || only === 'system' ? reviewSystem(screen, warnings) : []),
  ];
  return all.sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
}

export function reviewMarkdown(screen, findings, { title = 'Design review', judgement } = {}) {
  const count = (s) => findings.filter((f) => f.severity === s).length;
  const lines = [`# ${title}: ${screen.name}`, '', `${findings.length} finding(s): ${count('error')} error, ${count('warning')} warning, ${count('info')} info.`,
    'Colour contrast is not listed: every colour is a Kyma role, and the token build checks all 162 pairs in every theme and mode.', ''];
  if (findings.length) {
    lines.push('| Severity | Area | Rule | Finding | Fix |', '| --- | --- | --- | --- | --- |');
    for (const f of findings) lines.push(`| ${f.severity} | ${f.area} | ${f.rule} | ${f.message.replace(/\|/g, '\\|')} | ${f.fix.replace(/\|/g, '\\|')} |`);
    lines.push('');
  }
  if (judgement) lines.push('## Judgement', '', judgement.trim(), '');
  return lines.join('\n');
}
