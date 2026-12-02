// Copied from Kyma (scripts/host/check.js) by install-guard. Do not edit here: change it in Kyma and install again.
// Kyma's rule-based review, run on another team's TSX (the host). Reads the host profile
// (host.json), the curated map (map.json) and the host's voice guide (voice.md), and reports:
//   system  palette classes and hex values where semantic tokens exist, raw elements where a
//           primitive exists, one-off sizes, text dimmed with opacity
//   a11y    icon-only buttons with no name, images without alt, click handlers on non-controls
//   states  empty rows that do not span the table, fallbacks that can never show
//   copy    the voice-guide rules (sentence case, vague actions, generic errors…) with the
//           host's proper nouns, plus "..." for "…"
// Judgement (does the design solve the problem?) is not here: the kyma-host skill adds it.
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import ts from 'typescript';
import { checkCopy } from './review.js';

const TW_FAMILIES = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
const RAW_COPY = { button: 'button', h1: 'heading', h2: 'heading', h3: 'heading', h4: 'heading', label: 'label', th: 'column header', legend: 'heading', option: 'option' };
const COLOR_UTIL = '(?:bg|text|border(?:-[trblxy])?|ring|ring-offset|fill|stroke|from|to|via|outline|divide|placeholder|shadow|decoration|accent|caret)';

/** Proper nouns from a voice guide: multi-word phrases and single words. */
export function voiceNouns(md) {
  const line = md.split('\n').find((l) => l.startsWith('Proper nouns:'));
  const all = line ? line.replace('Proper nouns:', '').split(',').map((s) => s.trim()).filter(Boolean) : [];
  return { phrases: all.filter((s) => /\s/.test(s)), proper: new Set(all.filter((s) => !/\s/.test(s))) };
}

/** Semantic utilities whose value is a given palette step, e.g. "charcoal-850" → ["background-dimmed"]. */
function reverseTokens(profile) {
  const rev = {};
  for (const [name, value] of Object.entries(profile.tokens?.semantic ?? {})) {
    const m = String(value).match(/^var\(--color-([a-z]+-\d{2,4})\)$/);
    if (m) (rev[m[1]] ??= []).push(name);
  }
  return rev;
}

function stringsIn(node, sf, out = []) {
  if (!node) return out;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) out.push(node.text);
  else if (ts.isTemplateExpression(node)) { out.push(node.head.text); for (const s of node.templateSpans) { stringsIn(s.expression, sf, out); out.push(s.literal.text); } }
  else ts.forEachChild(node, (c) => { stringsIn(c, sf, out); });
  return out;
}

function tagName(el, sf) { return el.tagName.getText(sf); }
function attrs(el) { return el.attributes.properties.filter(ts.isJsxAttribute); }
function attr(el, name) { return attrs(el).find((a) => a.name.getText() === name); }
function attrString(a) {
  if (!a?.initializer) return null;
  if (ts.isStringLiteral(a.initializer)) return a.initializer.text;
  if (ts.isJsxExpression(a.initializer) && a.initializer.expression && (ts.isStringLiteral(a.initializer.expression) || ts.isNoSubstitutionTemplateLiteral(a.initializer.expression))) return a.initializer.expression.text;
  return null;
}

/** Text a JSX element shows directly: its JSX text and string-literal children. */
function directText(node, sf) {
  if (!ts.isJsxElement(node)) return '';
  return node.children.map((c) => {
    if (ts.isJsxText(c)) return c.text;
    if (ts.isJsxExpression(c) && c.expression && (ts.isStringLiteral(c.expression) || ts.isNoSubstitutionTemplateLiteral(c.expression))) return c.expression.text;
    return ' ';
  }).join('').replace(/\s+/g, ' ').trim();
}
function hasDynamicChildren(node) {
  return ts.isJsxElement(node) && node.children.some((c) => (ts.isJsxExpression(c) && c.expression && !ts.isStringLiteral(c.expression)) || ts.isJsxElement(c) || ts.isJsxSelfClosingElement(c));
}

/**
 * @param {string} file    path for messages
 * @param {string} src     TSX source
 * @param {object} ctx     { profile, map, voice: { phrases, proper }, isPrimitive }
 */
export function checkSource(file, src, { profile, map, voice, isPrimitive = false }) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const findings = [];
  const copy = [];
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const add = (n, f) => findings.push({ file, line: line(n), ...f });

  const families = [...new Set([...(Object.keys(profile.tokens?.palette ?? {})), ...TW_FAMILIES])];
  const paletteRe = new RegExp(`^(?:[\\w-]+:)*-?${COLOR_UTIL}-(${families.join('|')})-(\\d{2,4})(?:\\/\\d+)?$`);
  const rev = reverseTokens(profile);
  const raw = map.rawElements ?? {};
  const copyComps = map.copyComponents ?? {};
  const copyProps = map.copyProps ?? {};

  function checkClasses(n, strings) {
    for (const cls of strings.join(' ').split(/\s+/).filter(Boolean)) {
      let m;
      if ((m = cls.match(paletteRe))) {
        const step = `${m[1]}-${m[2]}`;
        const sem = rev[step];
        add(n, { area: 'system', rule: 'palette-class', severity: 'warning', text: cls,
          message: `\`${cls}\` uses the ${m[1]} palette directly, so it will not follow the light, black and white themes`,
          fix: sem ? `Use the semantic token for this role. Same value today: ${sem.map((s) => cls.replace(`${m[1]}-${m[2]}`, s)).join(' or ')} (check it is the right role)` : 'Use the semantic utility for this role (see map.json colorRoles), or propose a new semantic token' });
      } else if (/^(?:[\w-]+:)*opacity-(\d{2})$/.test(cls) && !/^(?:[\w-]+:)+/.test(cls) && dimmable(n)) {
        add(n, { area: 'system', rule: 'opacity-dim', severity: 'info', text: cls, message: `\`${cls}\` dims text with opacity, which the themes and contrast overlay cannot adjust`, fix: 'Use the dimmed text token (map.json colorRoles: text.secondary or text.disabled)' });
      } else if (/-\[(#|rgb|hsl|oklch)/i.test(cls)) {
        add(n, { area: 'system', rule: 'raw-colour', severity: 'error', text: cls, message: `\`${cls}\` hard-codes a colour`, fix: 'Use a semantic colour utility' });
      } else if (/-\[\d+(\.\d+)?(px|rem)\]/.test(cls) && !/^(?:[\w-]+:)*(min-|max-)?(w|h|basis|grid-cols|grid-rows|size)-/.test(cls)) {
        add(n, { area: 'system', rule: 'one-off-size', severity: 'info', text: cls, message: `\`${cls}\` is a one-off size`, fix: 'Use the spacing or type scale; if no step fits, raise it as a gap' });
      }
    }
  }

  // An opacity class on a text wrapper (span, p, div with no interactive child) dims copy.
  function dimmable(attrNode) {
    const el = attrNode.parent?.parent; // JsxAttribute → JsxAttributes → opening/self-closing element
    if (!el || !(ts.isJsxOpeningElement(el) || ts.isJsxSelfClosingElement(el))) return false;
    return ['span', 'p', 'div', 'Paragraph'].includes(tagName(el, sf));
  }

  // Tables: a full-width cell (colSpan) must span every header column.
  function checkTable(node) {
    const headers = [];
    const spans = [];
    (function walk(n, inHeader) {
      if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
        const el = ts.isJsxElement(n) ? n.openingElement : n;
        const tag = tagName(el, sf);
        if (/^(TableHeader|thead)$/.test(tag)) inHeader = true;
        if (/^(TableBody|tbody)$/.test(tag)) inHeader = false;
        if (inHeader && /^(TableHeaderCell|th)$/.test(tag)) {
          // A header inside {cond && …} or {cond ? … : …} may not render.
          let a = n.parent, conditional = false;
          while (a && !(ts.isJsxElement(a) && /^(TableRow|tr)$/.test(tagName(a.openingElement, sf)))) { if (ts.isJsxExpression(a)) conditional = true; a = a.parent; }
          headers.push({ el, conditional });
        }
        const cs = attr(el, 'colSpan');
        const v = cs?.initializer && ts.isJsxExpression(cs.initializer) && cs.initializer.expression && ts.isNumericLiteral(cs.initializer.expression) ? Number(cs.initializer.expression.text) : null;
        if (!inHeader && v !== null) spans.push({ el, v });
      }
      ts.forEachChild(n, (c) => { walk(c, inHeader); });
    })(node, false);
    const max = headers.length, min = headers.filter((h) => !h.conditional).length;
    if (!max) return;
    for (const s of spans) if ((s.v < min || s.v > max) && s.v > 1 && s.v >= min - 1) {
      const cols = min === max ? `${max}` : `${min}–${max}`;
      add(s.el, { area: 'states', rule: 'colspan', severity: s.v < min ? 'warning' : 'info', text: `colSpan={${s.v}}`, message: s.v < min ? `A full-width row spans ${s.v} of ${cols} columns, so it stops short of the table's edge` : `A full-width row spans ${s.v} of ${cols} columns, adding an implicit extra column`, fix: min === max ? `colSpan={${max}}, or derive it from the column list` : 'Derive colSpan from the same condition as the conditional columns' });
    }
  }

  function visit(node, ancestors) {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const el = ts.isJsxElement(node) ? node.openingElement : node;
      const tag = tagName(el, sf);
      const isRaw = /^[a-z]/.test(tag);
      if (tag === 'Table' || tag === 'table') checkTable(node);

      // className, including cn(...)/clsx(...) arguments and conditionals
      // Also any *ClassName prop a primitive takes (leadingIconClassName, containerClassName…).
      for (const a of attrs(el).filter((x) => /^(className|\w+ClassName)$/.test(x.name.getText(sf)))) {
        if (a.initializer) checkClasses(a, stringsIn(a.initializer, sf));
      }

      // style={{ color: '#fff' }}
      const style = attr(el, 'style');
      if (style?.initializer) for (const s of stringsIn(style.initializer, sf)) {
        if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(s)) add(style, { area: 'system', rule: 'raw-colour', severity: 'error', text: s, message: `Inline style hard-codes "${s}"`, fix: 'Use a semantic utility class' });
      }

      const hidden = tag === 'input' && attrString(attr(el, 'type')) === 'hidden';
      if (isRaw && raw[tag] && !isPrimitive && !hidden) {
        add(el, { area: 'system', rule: 'raw-element', severity: 'warning', text: `<${tag}>`, message: `Raw <${tag}> where the system has a primitive`, fix: `Use ${raw[tag]}` });
      }
      if (tag === 'img' && !attr(el, 'alt')) add(el, { area: 'a11y', rule: 'img-alt', severity: 'error', text: '<img>', message: 'Image has no alt text', fix: 'Add alt="" if decorative, or describe it' });
      if (isRaw && ['div', 'span', 'li', 'td', 'tr'].includes(tag) && attr(el, 'onClick') && !attr(el, 'role') && !attr(el, 'onKeyDown')) {
        add(el, { area: 'a11y', rule: 'click-non-control', severity: 'warning', text: `<${tag} onClick>`, message: `<${tag}> handles clicks but is not a control: keyboard and screen-reader users cannot use it`, fix: 'Use Button (variant minimal/…) or add role, tabIndex and a key handler' });
      }
      if (['Button', 'LinkButton'].includes(tag)) {
        const iconOnly = (attr(el, 'LeadingIcon') || attr(el, 'TrailingIcon') || attr(el, 'icon')) && !directText(node, sf) && !hasDynamicChildren(node) && !attr(el, 'text');
        const named = attr(el, 'aria-label') || attr(el, 'title') || attr(el, 'tooltip') || ancestors.some((a) => /Tooltip/.test(a));
        if (iconOnly && !named) add(el, { area: 'a11y', rule: 'icon-button-name', severity: 'error', text: `<${tag}>`, message: 'Icon-only button has no accessible name', fix: 'Add aria-label, and a SimpleTooltip so sighted users get the name too' });
      }

      // Copy: direct text of copy-carrying components, and string props that are copy
      const copyRole = copyComps[tag] ?? (isRaw ? RAW_COPY[tag] : undefined);
      if (copyRole) {
        const t = directText(node, sf);
        if (t && /[A-Za-z]/.test(t)) copy.push({ text: t, role: copyRole, where: `${file}:${line(el)} <${tag}>` });
      }
      if (!isRaw || tag === 'input' || tag === 'textarea') for (const a of attrs(el)) {
        const role = copyProps[a.name.getText(sf)];
        const s = attrString(a);
        if (role && s && /[A-Za-z]/.test(s)) copy.push({ text: s, role: tag === 'input' || tag === 'textarea' ? 'placeholder' : role, where: `${file}:${line(a)} <${tag} ${a.name.getText(sf)}>` });
      }
      const next = [...ancestors, tag];
      ts.forEachChild(node, (c) => visit(c, next));
      return;
    }
    // x.map(...) || fallback: an array is always truthy, so the empty state never shows.
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) {
      const left = node.left;
      const rendered = (r) => ts.isJsxElement(r) || ts.isJsxSelfClosingElement(r) || ts.isJsxFragment(r) || ts.isStringLiteral(r) || ts.isNoSubstitutionTemplateLiteral(r) || (ts.isParenthesizedExpression(r) && rendered(r.expression));
      const optional = (e) => { let found = false; (function w(x) { if (x.questionDotToken) found = true; ts.forEachChild(x, (c) => { w(c); }); })(e); return found; };
      if (ts.isCallExpression(left) && ts.isPropertyAccessExpression(left.expression) && ['map', 'filter', 'flatMap', 'slice'].includes(left.expression.name.text) && rendered(node.right) && !optional(left.expression)) {
        add(node, { area: 'states', rule: 'fallback-never-shown', severity: 'warning', text: node.getText(sf).replace(/\s+/g, ' ').slice(0, 60),
          message: `\`.${left.expression.name.text}()\` always returns an array, so the fallback after \`${node.operatorToken.getText(sf)}\` never shows: the empty case renders nothing`,
          fix: 'Test the length first: list.length > 0 ? list.map(…) : fallback' });
      }
    }
    ts.forEachChild(node, (c) => visit(c, ancestors));
  }
  visit(sf, []);

  for (const f of checkCopy(copy, voice)) {
    const [, l] = f.where.match(/:(\d+) /) ?? [];
    findings.push({ file, line: Number(l) || 0, ...f });
  }
  for (const c of copy) if (/\.\.\.$/.test(c.text)) {
    const [, l] = c.where.match(/:(\d+) /) ?? [];
    findings.push({ file, line: Number(l) || 0, area: 'copy', rule: 'ellipsis', severity: 'info', text: c.text, message: `"${c.text}" uses three full stops`, fix: `Use the ellipsis character: "${c.text.replace(/\.\.\.$/, '…')}"` });
  }
  return findings;
}

const ORDER = { error: 0, warning: 1, info: 2 };
export function sortFindings(fs) {
  return fs.sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.area.localeCompare(b.area) || a.file.localeCompare(b.file) || a.line - b.line);
}

export function checkFiles(files, { root, profile, map, voiceMd }) {
  const voice = voiceNouns(voiceMd ?? '');
  const compDir = profile.components ? `${profile.app === '.' ? '' : profile.app + '/'}${profile.components}/` : null;
  const all = [];
  for (const abs of files) {
    const rel = relative(root, abs);
    all.push(...checkSource(rel, readFileSync(abs, 'utf8'), { profile, map, voice, isPrimitive: !!compDir && rel.startsWith(compDir) }));
  }
  return sortFindings(all);
}

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
export function reportMarkdown(findings, { title = 'Host review', host, files = [] } = {}) {
  const count = (sev) => findings.filter((f) => f.severity === sev).length;
  const out = [`# ${title}`, '', `Host: ${host}. Files: ${files.map((f) => `\`${f}\``).join(', ') || '—'}.`, '',
    `**${count('error')} errors · ${count('warning')} warnings · ${count('info')} notes.** Rule-based checks only; the judgement section is added by the kyma-host skill.`, ''];
  for (const area of ['a11y', 'states', 'system', 'copy']) {
    const fs = findings.filter((f) => f.area === area);
    out.push(`## ${{ a11y: 'Accessibility', states: 'States', system: 'Design system', copy: 'Copy' }[area]} (${fs.length})`, '');
    if (!fs.length) { out.push('Nothing found.', ''); continue; }
    out.push('| | Where | Finding | Fix |', '| --- | --- | --- | --- |');
    for (const f of fs) out.push(`| ${f.severity} | \`${esc(f.file)}:${f.line}\` | ${esc(f.message)} | ${esc(f.fix)} |`);
    out.push('');
  }
  out.push('## Judgement', '', '_To be written: problems no rule can find (see the kyma-host skill, step 4)._', '');
  return out.join('\n');
}
