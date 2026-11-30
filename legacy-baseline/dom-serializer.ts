// Generated IDs: React's useId (`_r_1_`, inside Base UI's `base-ui-_r_1_-list` too) and Base UI's
// toast ids (`toast-k3f9-1`, with a random part).
const GENERATED_ID = /_r_[0-9a-z]+_|\btoast-[0-9a-z]{1,4}-\d+\b/g

// Inline style properties that Base UI computes from layout. A non-zero pixel value of one of them
// depends on font metrics, so it differs between machines.
const MEASURED_PROPERTIES = new Set([
  'transform', 'clip-path', '--anchor-width', '--anchor-height', '--available-width', '--available-height',
  '--transform-origin', '--toast-height', '--toast-offset-y', '--toast-frontmost-height',
  '--scroll-area-thumb-height', '--scroll-area-corner-height', '--scroll-area-corner-width',
  '--scroll-area-overflow-x-start', '--scroll-area-overflow-x-end', '--scroll-area-overflow-y-start',
  '--scroll-area-overflow-y-end',
])
const NON_ZERO_PIXELS = /(^|[^\d.])(0\.\d*[1-9]|[1-9][\d.]*)px/

const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/** Numbers generated IDs in order of appearance, so the output does not depend on render order. */
class IdNumbering {
  private readonly ids = new Map<string, string>()

  replace(value: string): string {
    return value.replace(GENERATED_ID, id => {
      if (!this.ids.has(id)) this.ids.set(id, `:id${this.ids.size + 1}:`)
      return this.ids.get(id)!
    })
  }
}

const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const escapeText = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function normalizeStyle(style: string): string {
  return style
    .split(';')
    .map(declaration => declaration.trim())
    .filter(Boolean)
    .map(declaration => {
      const separator = declaration.indexOf(':')
      const property = declaration.slice(0, separator).trim()
      const measured = MEASURED_PROPERTIES.has(property) && NON_ZERO_PIXELS.test(declaration.slice(separator + 1))
      return measured ? `${property}: <measured>` : declaration
    })
    .join('; ')
}

function startTag(element: Element, ids: IdNumbering): string {
  const attributes = [...element.attributes]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ name, value }) => [name, ids.replace(name === 'style' ? normalizeStyle(value) : value)])
    // Base UI leaves `style=""` behind after it unlocks page scrolling. It equals no attribute, and
    // keeping it would make a capture depend on the stories rendered before it.
    .filter(([name, value]) => !(name === 'style' && value === ''))
    .map(([name, value]) => (value === '' ? name : `${name}="${escapeAttribute(value)}"`))
  return `<${element.localName}${attributes.map(a => ` ${a}`).join('')}>`
}

function serializeNode(node: Node, depth: number, ids: IdNumbering, lines: string[]): void {
  const indent = '  '.repeat(depth)
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent!.replace(/\s+/g, ' ').trim()
    if (text) lines.push(indent + escapeText(ids.replace(text)))
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return
  const element = node as Element
  lines.push(indent + startTag(element, ids))
  if (VOID_ELEMENTS.has(element.localName)) return
  for (const child of element.childNodes) serializeNode(child, depth + 1, ids, lines)
  lines.push(`${indent}</${element.localName}>`)
}

/** The element's tag and classes, or its tag and role when it has no class. */
function selectorOf(element: Element): string {
  const classes = [...element.classList].map(c => `.${c}`).join('')
  const role = element.getAttribute('role')
  return `${element.localName}${classes}${!classes && role ? `[role="${role}"]` : ''}`
}

/** A short, stable description of an element: its selector, and its label or text. */
export function describeElement(element: Element): string {
  const name = (element.getAttribute('aria-label') ?? element.textContent ?? '').replace(/\s+/g, ' ').trim()
  return name ? `${selectorOf(element)} "${name.slice(0, 60)}"` : selectorOf(element)
}

/**
 * The document as indented HTML: the `<html>` start tag and the whole `<body>`, which holds the
 * story and every portal. Attributes are sorted, generated IDs are numbered, and layout-dependent
 * inline styles read `<measured>`.
 */
export function serializeDocument(): string {
  const ids = new IdNumbering()
  const lines = [startTag(document.documentElement, ids)]
  serializeNode(document.body, 0, ids, lines)
  return lines.join('\n')
}

/**
 * Records the `data-*` attributes that appear on an element while a state is reached and are gone
 * when it has settled, such as `data-starting-style` and `data-ending-style`.
 */
export function recordTransientAttributes(): { stop(): string[] } {
  const seen = new Map<Element, Set<string>>()
  const inserted = new WeakSet<Element>()
  const note = (element: Element, name: string) => {
    if (!name.startsWith('data-')) return
    if (!seen.has(element)) seen.set(element, new Set())
    seen.get(element)!.add(name)
  }
  const noteSubtree = (node: Node) => {
    if (!(node instanceof Element)) return
    for (const element of [node, ...node.querySelectorAll('*')]) {
      inserted.add(element)
      for (const { name } of element.attributes) note(element, name)
    }
  }
  // An attribute that an element had when it was inserted can be removed before this callback
  // runs. Its removal record still names it.
  const handle = (records: MutationRecord[]) => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(noteSubtree)
      else if (record.oldValue === null || inserted.has(record.target as Element)) note(record.target as Element, record.attributeName!)
    }
  }
  const observer = new MutationObserver(handle)
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: true })
  return {
    stop() {
      handle(observer.takeRecords())
      observer.disconnect()
      const transient = new Set<string>()
      for (const [element, names] of seen) {
        for (const name of names) {
          if (!element.isConnected || !element.hasAttribute(name)) transient.add(`${selectorOf(element)}[${name}]`)
        }
      }
      return [...transient].sort()
    },
  }
}
