import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { createSheet } from '../native.js'

const closeGlyph = `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square">
  <path d="M4 4l8 8M12 4l-8 8"></path>
</svg>`

// The legacy stories' SettingsSheet as native markup: the DOM capture in
// docs/migration/dom-baseline/components-sheet.html without what Base UI adds. The trigger opens
// the sheet by its id, and the close button closes it through the form.
const settingsSheet = (id: string, side: 'left' | 'right') => `
  <button type="button" class="ui-button" data-variant="secondary" commandfor="${id}" command="show-modal">Open settings</button>
  <dialog class="ui-chrome ui-sheet" data-side="${side}" id="${id}" aria-labelledby="${id}-title" aria-describedby="${id}-description">
    <div class="ui-chrome-titlebar ui-sheet-header">
      <h2 class="ui-chrome-title" id="${id}-title">Settings</h2>
    </div>
    <p class="ui-sheet-description" id="${id}-description">Display preferences for this browser.</p>
    <div style="display: grid; gap: 8px; padding: 16px">
      <label class="ui-label">Pin detail opacity</label>
      <input class="ui-slider" type="range" value="80" aria-label="Pin detail opacity">
    </div>
    <div class="ui-sheet-footer">
      <button type="button" class="ui-button" data-variant="primary">Done</button>
    </div>
    <form method="dialog">
      <button class="ui-button ui-sheet-close" data-variant="ghost" data-size="icon-sm" aria-label="Close">
        ${closeGlyph}
      </button>
    </form>
  </dialog>`

// A sheet named by its aria-label, without the close button (roach's two sheets).
const labeledSheet = `
  <button type="button" class="ui-button" data-variant="secondary" commandfor="filters" command="show-modal">Filters</button>
  <dialog class="ui-chrome ui-sheet" data-side="right" id="filters" aria-label="Filters">
    <div class="ui-chrome-titlebar ui-sheet-header">
      <h2 class="ui-chrome-title">Filters</h2>
    </div>
    <p class="ui-sheet-description">Narrow the list below.</p>
    <div class="ui-sheet-footer">
      <button type="button" class="ui-button" data-variant="primary">Apply</button>
    </div>
  </dialog>`

// Renders the markup and creates the controller of each sheet in it, as a consumer's script does.
// `showModal()` needs the sheet on the page, and Storybook adds the returned element to the page
// right after the render function returns, so the sheet `openId` opens in a microtask.
function renderSheets(html: string, openId?: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  for (const sheet of root.querySelectorAll('dialog')) createSheet(sheet)
  const opened = openId ? root.querySelector<HTMLDialogElement>(`#${openId}`) : null
  if (opened) queueMicrotask(() => opened.showModal())
  return root
}

// A press and release at a point of the sheet, emulated as Testing Library does. A real click on
// the backdrop targets the sheet at a point outside its box (src/sheet/sheet.test.mjs checks
// that with trusted input).
async function clickSheetAt(sheet: HTMLElement, clientX: number, clientY: number) {
  await userEvent.pointer({ keys: '[MouseLeft]', target: sheet, coords: { clientX, clientY } })
}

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

// The duration of the slide-in, read off a probe so that the assertion survives a theme that
// changes --ui-duration: the transition uses calc(2 * var(--ui-duration)).
const twoDurations = () => {
  const probe = document.createElement('span')
  probe.style.transitionDuration = 'calc(2 * var(--ui-duration))'
  document.body.append(probe)
  const duration = getComputedStyle(probe).transitionDuration
  probe.remove()
  return duration
}

// The entry slide lasts 2 * --ui-duration; the geometry steps measure after it has finished.
const slideFinished = () => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => {})))

const meta = {
  title: 'Components/Sheet',
} satisfies Meta

export default meta
type Story = StoryObj

export const OpenRight: Story = {
  render: () => renderSheets(settingsSheet('sheet-right', 'right'), 'sheet-right'),
  play: async ({ step }) => {
    const sheet = await screen.findByRole('dialog', { name: 'Settings' })

    await step('sheet-sides: it is full height on the right edge with the inner border', async () => {
      await slideFinished()
      const box = sheet.getBoundingClientRect()
      await expect(box.top).toBe(0)
      await expect(box.bottom).toBe(document.documentElement.clientHeight)
      await expect(box.right).toBe(document.documentElement.clientWidth)
      const style = getComputedStyle(sheet)
      // The border-width rules use --ui-border-width, so the assertion reads it off the sheet.
      await expect(style.borderLeftWidth).toBe(style.getPropertyValue('--ui-border-width'))
      await expect(style.borderRightWidth).toBe('0px')
    })

    await step('sheet-sides: it slides in from the right, over twice the duration token', async () => {
      // The slide is the first transition of the sheet; the probe reads calc(2 * var(--ui-duration))
      // as a computed duration, so the assertion survives a theme that changes --ui-duration.
      const style = getComputedStyle(sheet)
      await expect(style.transitionProperty.split(', ')[0]).toBe('translate')
      await expect(style.transitionDuration.split(', ')[0]).toBe(twoDurations())
    })

    await step('sheet-sides: reduced motion turns the slide-in off, and without it back on', async () => {
      const session = await emulatedMedia()
      await session.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      })
      try {
        await expect(getComputedStyle(sheet).transitionDuration).toBe('0s')
      } finally {
        await session.send('Emulation.setEmulatedMedia', {})
      }
      const style = getComputedStyle(sheet)
      await expect(style.transitionDuration.split(', ')[0]).toBe(twoDurations())
    })
  },
}

export const OpenLeft: Story = {
  render: () => renderSheets(settingsSheet('sheet-left', 'left'), 'sheet-left'),
  play: async ({ step }) => {
    const sheet = await screen.findByRole('dialog', { name: 'Settings' })

    await step('sheet-sides: it is full height on the left edge with the inner border', async () => {
      await slideFinished()
      const box = sheet.getBoundingClientRect()
      await expect(box.top).toBe(0)
      await expect(box.bottom).toBe(document.documentElement.clientHeight)
      await expect(box.left).toBe(0)
      const style = getComputedStyle(sheet)
      await expect(style.borderRightWidth).toBe(style.getPropertyValue('--ui-border-width'))
      await expect(style.borderLeftWidth).toBe('0px')
    })

    await step('sheet-sides: it slides in from the left, over twice the duration token', async () => {
      // The slide is the first transition of the sheet; the probe reads calc(2 * var(--ui-duration))
      // as a computed duration, so the assertion survives a theme that changes --ui-duration.
      const style = getComputedStyle(sheet)
      await expect(style.transitionProperty.split(', ')[0]).toBe('translate')
      await expect(style.transitionDuration.split(', ')[0]).toBe(twoDurations())
    })

    await step('sheet-sides: reduced motion turns the slide-in off, and without it back on', async () => {
      const session = await emulatedMedia()
      await session.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      })
      try {
        await expect(getComputedStyle(sheet).transitionDuration).toBe('0s')
      } finally {
        await session.send('Emulation.setEmulatedMedia', {})
      }
      const style = getComputedStyle(sheet)
      await expect(style.transitionDuration.split(', ')[0]).toBe(twoDurations())
    })
  },
}

export const NamedByLabel: Story = {
  render: () => renderSheets(labeledSheet),
  play: async ({ canvas, step }) => {
    await step('sheet-named-by-label: the trigger opens a dialog named by the aria-label', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Filters' }))
      await screen.findByRole('dialog', { name: 'Filters' })
    })

    await step('sheet-named-by-label: there is no close button and no close form', async () => {
      const sheet = screen.getByRole('dialog', { name: 'Filters' })
      await expect(sheet.querySelector('.ui-sheet-close')).toBeNull()
      await expect(sheet.querySelector('form[method="dialog"]')).toBeNull()
    })
  },
}

export const OpensAndCloses: Story = {
  render: () => renderSheets(settingsSheet('sheet-open-close', 'right')),
  play: async ({ canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Open settings' })

    await step('opens: the trigger opens a sheet named "Settings"', async () => {
      await userEvent.click(trigger)
      await screen.findByRole('dialog', { name: 'Settings' })
    })

    // The close button sits over the title bar and takes its text color.
    const close = screen.getByRole('button', { name: 'Close' })
    await step('sheet-closes: the close button has the color of the title', async () => {
      await expect(getComputedStyle(close).color).toBe(getComputedStyle(screen.getByRole('heading', { name: 'Settings' })).color)
    })

    await step('sheet-closes: the close button closes the sheet', async () => {
      await userEvent.click(close)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })

    await step('focus-returns: focus is back on the trigger', async () => {
      await expect(trigger).toHaveFocus()
    })

    await step('sheet-closes: a click inside leaves it open, a click on the backdrop closes it', async () => {
      await userEvent.click(trigger)
      const sheet = await screen.findByRole('dialog', { name: 'Settings' })
      await userEvent.click(screen.getByText('Display preferences for this browser.'))
      const box = sheet.getBoundingClientRect()
      await clickSheetAt(sheet, box.left + 4, box.bottom - 4)
      await expect(sheet).toHaveAttribute('open')
      await clickSheetAt(sheet, box.left - 10, box.bottom + 10)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(trigger).toHaveFocus()
    })
  },
}
