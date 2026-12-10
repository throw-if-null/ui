/**
 * The local candidate of the UI-029 positioning PoC: the minimum the menu, the custom select and
 * the tooltip need. `positionPopup(anchor, popup, options)` positions one popup against one anchor
 * and keeps it positioned while it is open: it flips to the other side when the preferred side
 * cannot hold the popup and the other side holds more, shifts the popup back into the viewport,
 * reports the space through `--available-height` and `--anchor-width`, derives `--transform-origin`
 * from the final placement, and repositions on every scroll and window resize. The popup must be a
 * popover or otherwise `position: fixed`, so the coordinates are viewport coordinates. Every write
 * goes through the CSSOM, which a strict CSP allows; no inline script and no eval is involved.
 * `destroy()` removes the listeners; the last coordinates stay on the element.
 */
const PADDING = 8

export function positionPopup(anchor, popup, options = {}) {
  const placement = options.placement ?? 'bottom-start'
  const sideOffset = options.sideOffset ?? 6
  const listeners = new AbortController()

  const apply = () => {
    const anchorRect = anchor.getBoundingClientRect()
    const popupRect = popup.getBoundingClientRect()
    const side = placement.startsWith('top') ? 'top' : 'bottom'
    const align = placement.endsWith('-start') ? 'start' : placement.endsWith('-end') ? 'end' : 'center'
    const spaceBelow = window.innerHeight - PADDING - anchorRect.bottom - sideOffset
    const spaceAbove = anchorRect.top - sideOffset - PADDING

    // Flip only when the preferred side cannot hold the popup and the other side holds more.
    let placed = side
    if (side === 'bottom' && popupRect.height > spaceBelow && spaceAbove > spaceBelow) placed = 'top'
    if (side === 'top' && popupRect.height > spaceAbove && spaceBelow > spaceAbove) placed = 'bottom'

    const availableHeight = Math.max(placed === 'bottom' ? spaceBelow : spaceAbove, 0)
    const shownHeight = Math.min(popupRect.height, availableHeight)
    let top = placed === 'bottom'
      ? anchorRect.bottom + sideOffset
      : anchorRect.top - sideOffset - shownHeight
    let left = align === 'start'
      ? anchorRect.left
      : align === 'end'
        ? anchorRect.right - popupRect.width
        : anchorRect.left + (anchorRect.width - popupRect.width) / 2
    // Shift back into the viewport when the popup overflows a side.
    if (left + popupRect.width > window.innerWidth - PADDING) {
      left = window.innerWidth - PADDING - popupRect.width
    }
    if (left < PADDING) left = PADDING
    if (top + shownHeight > window.innerHeight - PADDING) top = window.innerHeight - PADDING - shownHeight
    if (top < PADDING) top = PADDING

    popup.style.left = `${left}px`
    popup.style.top = `${top}px`
    popup.style.setProperty('--available-height', `${availableHeight}px`)
    popup.style.setProperty('--anchor-width', `${anchorRect.width}px`)
    popup.style.setProperty(
      '--transform-origin',
      `${placed === 'bottom' ? 'top' : 'bottom'} ${align === 'start' ? 'left' : align === 'end' ? 'right' : 'center'}`,
    )
    popup.dataset.side = placed
    popup.dataset.align = align
    popup.__pocWrites = (popup.__pocWrites ?? 0) + 1
  }

  apply()
  document.addEventListener('scroll', apply, { capture: true, passive: true, signal: listeners.signal })
  window.addEventListener('resize', apply, { signal: listeners.signal })

  return {
    update: apply,
    destroy() {
      listeners.abort()
    },
  }
}
