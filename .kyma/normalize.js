// Copied from Kyma (scripts/screen/normalize.js) by install-guard. Do not edit here: change it in Kyma and install again.
// One canonical form for screen JSON, whichever side it came from (Figma or TSX), so that
// figma → JSON → TSX → JSON round-trips exactly and diffs between versions are meaningful.

export const DEFAULTS = {
  Button: { variant: 'primary', size: 'md' },
  IconButton: { variant: 'ghost', size: 'md' },
  Badge: { tone: 'neutral', variant: 'subtle', size: 'md' },
  Input: { size: 'md' },
  Select: { size: 'md' },
  Card: { elevation: 'flat' },
  RadioGroup: { orientation: 'vertical' },
  Sparkline: { type: 'line', tone: 'accent', size: 'md' },
  StatTile: { trend: 'flat', sentiment: 'neutral' },
  Progress: { tone: 'accent', size: 'md', max: 100 },
  Textarea: { variant: 'boxed' },
  Media: { ratio: '4:3', tone: 'neutral', radius: 'lg' },
  Table: { size: 'md' },
  Menu: { align: 'end' },
};

// Component nodes can sit inside props: a chart, an action, a menu trigger, a table cell.
function nestedComponents(v, out = []) {
  if (Array.isArray(v)) v.forEach((x) => nestedComponents(x, out));
  else if (v && typeof v === 'object') {
    if (v.type === 'component') out.push(v);
    else Object.values(v).forEach((x) => nestedComponents(x, out));
  }
  return out;
}

function stripDefaults(node) {
  const d = DEFAULTS[node.component];
  if (d && node.props) for (const [k, v] of Object.entries(d)) if (node.props[k] === v) delete node.props[k];
  for (const c of nestedComponents(Object.values(node.props ?? {}))) normalizeNode(c, null);
}

export function normalizeNode(node, parent) {
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'component') stripDefaults(node);
  // A Card's content slot lays its children out like a column Stack.
  if (node.type === 'component' && node.component === 'Card' && node.children?.length) {
    const slot = { type: 'stack', children: node.children };
    normalizeNode(slot, null);
    node.children = slot.children;
    return node;
  }
  // A SideNav's header and footer are nodes laid out in a column (they stretch, as in CSS).
  if (node.type === 'component' && node.component === 'SideNav') for (const k of ['header', 'footer']) if (node.props?.[k] && typeof node.props[k] === 'object') normalizeNode(node.props[k], null);
  if (node.type === 'stack') {
    if (node.direction === 'column') delete node.direction;
    for (const k of ['gap', 'padding', 'paddingX', 'paddingY']) if (node[k] === 0) delete node[k];
    for (const c of node.children ?? []) normalizeNode(c, node);
    const stretch = (node.direction ?? 'column') === 'column' && !node.align;
    for (const c of node.children ?? []) {
      c.layout = { ...(c.layout ?? {}) };
      if ((node.direction ?? 'column') === 'row') { delete c.layout.fill; delete c.layout.hug; }
      if (stretch) { if (!c.layout.hug) c.layout.fill = true; } else { delete c.layout.fill; delete c.layout.hug; }
      if (c.layout.hug === 'baseline') c.layout.hug = 'start';
      if (!Object.keys(c.layout).length) delete c.layout;
    }
  }
  for (const c of node.type === 'component' ? node.children ?? [] : []) normalizeNode(c, null);
  return node;
}

export function normalize(screen) {
  const s = structuredClone(screen);
  normalizeNode(s.root, null);
  if (s.root?.layout) delete s.root.layout;
  return s;
}
