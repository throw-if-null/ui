/**
 * The `@floating-ui/dom` candidate of the UI-029 positioning PoC, wired to the same
 * `positionPopup(anchor, popup, options) -> { update, destroy }` contract as
 * `local-positioning.mjs` so the PoC drives both through identical steps. Flip, shift and the
 * coordinates come from `computePosition`; the repositioning loop from `autoUpdate`. Floating UI
 * provides no available height, anchor width or transform origin, so the glue measures the anchor
 * again and writes the three custom properties the component CSS reads. Every write goes through
 * the CSSOM, which a strict CSP allows.
 */
import { autoUpdate, computePosition, flip, limitShift, offset, shift } from '@floating-ui/dom'

const PADDING = 8

export function positionPopup(anchor, popup, options = {}) {
  const placement = options.placement ?? 'bottom-start'
  const sideOffset = options.sideOffset ?? 6
  const align = placement.endsWith('-start') ? 'start' : placement.endsWith('-end') ? 'end' : 'center'

  const apply = () => {
    computePosition(anchor, popup, {
      placement,
      strategy: 'fixed',
      middleware: [offset(sideOffset), flip(), shift({ limiter: limitShift(), padding: PADDING })],
    }).then(({ x, y, placement: finalPlacement }) => {
      const anchorRect = anchor.getBoundingClientRect()
      const finalSide = finalPlacement.startsWith('top') ? 'top' : 'bottom'
      const availableHeight = finalSide === 'top'
        ? anchorRect.top - sideOffset - PADDING
        : window.innerHeight - PADDING - anchorRect.bottom - sideOffset

      popup.style.left = `${x}px`
      popup.style.top = `${y}px`
      popup.style.setProperty('--available-height', `${Math.max(availableHeight, 0)}px`)
      popup.style.setProperty('--anchor-width', `${anchorRect.width}px`)
      popup.style.setProperty(
        '--transform-origin',
        `${finalSide === 'bottom' ? 'top' : 'bottom'} ${align === 'start' ? 'left' : align === 'end' ? 'right' : 'center'}`,
      )
      popup.dataset.side = finalSide
      popup.dataset.align = align
      popup.__pocWrites = (popup.__pocWrites ?? 0) + 1
    })
  }

  apply()
  const stop = autoUpdate(anchor, popup, apply)

  return {
    update: apply,
    destroy: stop,
  }
}
