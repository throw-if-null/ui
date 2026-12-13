import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'
import { createDockedPanel, createSelect } from '../native.js'

// The close button of the title bar. Its SVG is the close glyph that every window-like surface
// shares, documented in .storybook-native/Window.mdx.
const closeGlyph = `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square">
  <path d="M4 4l8 8M12 4l-8 8"></path>
</svg>`

const closeButton = `<button type="button" class="ui-button" data-variant="ghost" data-size="icon-sm" aria-label="Close">
  ${closeGlyph}
</button>`

// The legacy stories' long list, taller than the row: the body scrolls it.
const log = (count: number) =>
  Array.from({ length: count }, (_, i) => `<p class="ui-text">Log entry ${i + 1}</p>`).join('')

// The panel in a 320px high row, next to the content it is docked beside. The consumer sets the
// row's height and the panel's width; the panel takes the row's height.
const layout = (side: 'left' | 'right', body: string, titlebar = '') => `
    <div style="display: flex; flex-direction: ${side === 'right' ? 'row-reverse' : 'row'}; height: 320px">
      <section class="ui-chrome ui-docked-panel" data-side="${side}" aria-labelledby="house-2-title" style="width: 280px">
        <div class="ui-docked-panel-header">
          <span class="ui-chrome-title" id="house-2-title">House 2</span>
          ${titlebar}
        </div>
        <div class="ui-scroll-area ui-docked-panel-body" tabindex="0">
          <div class="ui-docked-panel-content">${body}</div>
        </div>
      </section>
      <div style="flex: 1; padding: 16px">Map</div>
    </div>`

// The reduced-motion emulation of the sides criterion: vitest does not type the provider's CDP
// session, so the story types the one method it needs. The stories run in Chromium (vitest.config),
// where the emulated media of the page reaches its frames.
const emulatedMedia = async () => {
  const { cdp } = await import('vitest/browser')
  return cdp() as unknown as {
    send(method: 'Emulation.setEmulatedMedia', params?: {
      features?: Array<{ name: string, value: string }>
    }): Promise<unknown>
  }
}

const meta = {
  title: 'Components/DockedPanel',
} satisfies Meta

export default meta
type Story = StoryObj

export const Left: Story = {
  render: () => layout('left', log(30)),
  play: async ({ canvas, step }) => {
    const panel = canvas.getByRole('region', { name: 'House 2' })
    const body = panel.querySelector('.ui-docked-panel-body')!

    await step('fills-parent: the panel is 320 px high in the 320 px row', async () => {
      await expect(panel.getBoundingClientRect().height).toBe(320)
    })

    await step('fills-parent: the taller content scrolls inside the body', async () => {
      await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
      await expect(getComputedStyle(body).overflow).toBe('auto')
    })

    await step('sides: the outline is on the inner edge and the parent edge has none', async () => {
      const style = getComputedStyle(panel)
      // The border-width rules use --ui-border-width, so the assertion reads it off the panel.
      await expect(style.borderRightWidth).toBe(style.getPropertyValue('--ui-border-width'))
      await expect(style.borderLeftWidth).toBe('0px')
    })

    await step('sides: it slides in from the left, over twice the duration token', async () => {
      // The probe reads calc(2 * var(--ui-duration)) as a computed duration, so the assertion
      // survives a theme that changes --ui-duration.
      const probe = document.createElement('span')
      probe.style.animationDuration = 'calc(2 * var(--ui-duration))'
      document.body.append(probe)
      const twoDurations = getComputedStyle(probe).animationDuration
      probe.remove()
      const style = getComputedStyle(panel)
      await expect(style.animationName).toBe('ui-docked-panel-in-left')
      await expect(style.animationDuration).toBe(twoDurations)
    })

    await step('sides: reduced motion turns the slide-in off, and without it back on', async () => {
      const session = await emulatedMedia()
      await session.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      })
      try {
        await expect(getComputedStyle(panel).animationName).toBe('none')
      } finally {
        await session.send('Emulation.setEmulatedMedia', {})
      }
      await expect(getComputedStyle(panel).animationName).toBe('ui-docked-panel-in-left')
    })
  },
}

export const Right: Story = {
  render: () => layout('right', log(30)),
  play: async ({ canvas, step }) => {
    const panel = canvas.getByRole('region', { name: 'House 2' })

    await step('sides: the outline is on the inner edge and the parent edge has none', async () => {
      const style = getComputedStyle(panel)
      await expect(style.borderLeftWidth).toBe(style.getPropertyValue('--ui-border-width'))
      await expect(style.borderRightWidth).toBe('0px')
    })

    await step('sides: it slides in from the right, over twice the duration token', async () => {
      const probe = document.createElement('span')
      probe.style.animationDuration = 'calc(2 * var(--ui-duration))'
      document.body.append(probe)
      const twoDurations = getComputedStyle(probe).animationDuration
      probe.remove()
      const style = getComputedStyle(panel)
      await expect(style.animationName).toBe('ui-docked-panel-in-right')
      await expect(style.animationDuration).toBe(twoDurations)
    })

    await step('sides: reduced motion turns the slide-in off, and without it back on', async () => {
      const session = await emulatedMedia()
      await session.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      })
      try {
        await expect(getComputedStyle(panel).animationName).toBe('none')
      } finally {
        await session.send('Emulation.setEmulatedMedia', {})
      }
      await expect(getComputedStyle(panel).animationName).toBe('ui-docked-panel-in-right')
    })
  },
}

export const ClosesWithButtonAndEscape: Story = {
  render: () => layout('left', '<button type="button" class="ui-button">Inside</button>', closeButton),
  play: async ({ canvas, step }) => {
    const title = canvas.getByText('House 2')
    const close = canvas.getByRole('button', { name: 'Close' })

    await step('header-colors: the close button has the color of the title', async () => {
      await expect(getComputedStyle(close).color).toBe(getComputedStyle(title).color)
    })

    // The close action is the consumer's: a click listener, as any consumer script adds one.
    // The Escape half of the name and the nested-overlay Escape are UI-034's.
    const onClose = fn()
    close.addEventListener('click', onClose)
    await step('close-click-once: a click runs the close listener once', async () => {
      await userEvent.click(close)
      await expect(onClose).toHaveBeenCalledOnce()
    })
  },
}

const selectMarkup = `
  <div class="ui-select-root">
    <button type="button" class="ui-select-trigger" role="combobox" aria-haspopup="listbox" aria-controls="country-list" aria-label="Country" popovertarget="country-popup" id="country-trigger">
      <span class="ui-select-value">Sweden</span>
    </button>
    <div popover class="ui-chrome ui-select-popup" id="country-popup" role="presentation" tabindex="-1">
      <div class="ui-select-list" role="listbox" id="country-list" aria-label="Country">
        <div class="ui-select-item" role="option" aria-selected="true" data-value="SE" tabindex="0"><div class="ui-select-item-text">Sweden</div></div>
        <div class="ui-select-item" role="option" aria-selected="false" data-value="GB" tabindex="-1"><div class="ui-select-item-text">United Kingdom</div></div>
      </div>
    </div>
  </div>`

function renderEscapePanel(): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = layout('left', '<button type="button" class="ui-button" id="inside">Inside</button>')
  createDockedPanel(root.querySelector('section')!)
  return root
}

export const EscapeRequestsClose: Story = {
  render: () => renderEscapePanel(),
  play: async ({ canvas, step }) => {
    const panel = canvas.getByRole('region', { name: 'House 2' })
    const inside = canvas.getByRole('button', { name: 'Inside' })
    const requests = fn()
    panel.addEventListener('ui:docked-panel-close-request', requests)

    await step('escape-requests-close: Escape inside the panel emits one close request', async () => {
      inside.focus()
      await userEvent.keyboard('{Escape}')
      await expect(requests).toHaveBeenCalledOnce()
      const event = requests.mock.calls[0][0] as CustomEvent
      await expect(event.detail).toEqual({ reason: 'escape' })
    })
  },
}

function renderEscapeInPopup(): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = layout('left', selectMarkup)
  const panel = root.querySelector('section')!
  createDockedPanel(panel)
  createSelect(root.querySelector<HTMLButtonElement>('#country-trigger')!)
  return root
}

export const EscapeInPopupClosesPopupOnly: Story = {
  render: () => renderEscapeInPopup(),
  play: async ({ canvas, step }) => {
    const panel = canvas.getByRole('region', { name: 'House 2' })
    const trigger = canvas.getByRole('combobox', { name: 'Country' })
    const requests = fn()
    panel.addEventListener('ui:docked-panel-close-request', requests)

    await step('escape-in-popup-closes-popup-only: Escape closes the listbox only', async () => {
      await userEvent.click(trigger)
      await waitFor(() => expect(screen.getByRole('listbox', { name: 'Country' })).toBeVisible())
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
      await expect(requests).not.toHaveBeenCalled()
    })

    await step('escape-requests-close: a second Escape emits one close request', async () => {
      trigger.focus()
      await userEvent.keyboard('{Escape}')
      await expect(requests).toHaveBeenCalledOnce()
    })
  },
}
