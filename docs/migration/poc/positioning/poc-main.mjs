// Wiring of the UI-029 PoC fixture: each popup opens through the Popover API and is positioned with
// the candidate that `?candidate=` selects. The candidate module implements
// `positionPopup(anchor, popup, options) -> { update, destroy }`; the driver drives it only through
// `__pocOpen`, `__pocClose` and the geometry of the elements.
const candidate = new URLSearchParams(location.search).get('candidate') === 'floating'
  ? './floating-positioning.mjs'
  : './local-positioning.mjs'

const widgets = {
  'menu-center': { trigger: 'menu-center-trigger', placement: 'bottom-start' },
  'menu-flip': { trigger: 'menu-flip-trigger', placement: 'bottom-start' },
  'menu-tall': { trigger: 'menu-tall-trigger', placement: 'bottom-start' },
  'select-shift': { trigger: 'select-shift-trigger', placement: 'bottom-start' },
  'menu-scroll': { trigger: 'menu-scroll-trigger', placement: 'bottom-start' },
  'tooltip-popup': { trigger: 'tooltip-trigger', placement: 'bottom' },
}

window.__pocErrors = []
const handles = new Map()

try {
  const { positionPopup } = await import(candidate)

  window.__pocOpen = id => {
    const widget = widgets[id]
    const popup = document.getElementById(id)
    const trigger = document.getElementById(widget.trigger)
    popup.showPopover()
    handles.set(id, positionPopup(trigger, popup, { placement: widget.placement, sideOffset: 6 }))
    trigger.setAttribute('aria-expanded', 'true')
  }

  window.__pocClose = id => {
    const widget = widgets[id]
    handles.get(id)?.destroy()
    handles.delete(id)
    document.getElementById(id).hidePopover()
    document.getElementById(widget.trigger).setAttribute('aria-expanded', 'false')
  }

  window.__pocReady = true
} catch (error) {
  window.__pocErrors.push(String(error))
  window.__pocReady = true
}
