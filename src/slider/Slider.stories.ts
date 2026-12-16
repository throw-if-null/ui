import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect } from 'storybook/test'
import { createSlider, type SliderHandle } from '../index.js'

// The controllers that play functions create. The cleanup that beforeEach returns destroys them
// when Storybook leaves or re-renders the story.
const handles: SliderHandle[] = []

function enhance(input: HTMLElement): SliderHandle {
  const handle = createSlider(input)
  handles.push(handle)
  return handle
}

// The range steps through the browser's default action for a trusted key, which a synthetic
// KeyboardEvent does not run, so the play functions press the keys with vitest/browser's real
// userEvent. It resolves only under Vitest, and its dynamic import keeps the Storybook build, which
// loads the stories but never runs their play functions, from evaluating it.
async function realUserEvent() {
  return import('vitest/browser').then(({ userEvent }) => userEvent)
}

const meta = {
  title: 'Components/Slider',
  beforeEach: () => () => {
    for (const handle of handles.splice(0)) handle.destroy()
  },
} satisfies Meta

export default meta
type Story = StoryObj

export const KeyboardStep: Story = {
  render: () => '<input class="ui-slider" type="range" value="60" aria-label="Opacity" style="width: 240px">',
  play: async ({ canvas, step }) => {
    const userEvent = await realUserEvent()
    const slider = canvas.getByRole('slider', { name: 'Opacity' })
    await step('keyboard-step: the range named "Opacity" at 60 steps to 61 on ArrowRight', async () => {
      // A click on a native range sets its value to the click position, so the story focuses it,
      // as the criterion's Given does.
      slider.focus()
      await expect(slider).toHaveFocus()
      await userEvent.keyboard('{ArrowRight}')
      await expect(slider).toHaveValue('61')
    })
  },
}

export const BoundsAndStep: Story = {
  render: () =>
    '<input class="ui-slider" type="range" min="10" max="100" step="5" value="35" aria-label="Opacity" style="width: 240px">',
  play: async ({ canvas, step }) => {
    const userEvent = await realUserEvent()
    const slider = canvas.getByRole('slider', { name: 'Opacity' })
    await step('bounds-and-step: End jumps to the maximum 100', async () => {
      slider.focus()
      await userEvent.keyboard('{End}')
      await expect(slider).toHaveValue('100')
    })
    await step('bounds-and-step: ArrowLeft steps back by 5 to 95', async () => {
      await userEvent.keyboard('{ArrowLeft}')
      await expect(slider).toHaveValue('95')
    })
  },
}

export const Disabled: Story = {
  render: () => '<input class="ui-slider" type="range" value="60" aria-label="Opacity" disabled style="width: 240px">',
  play: async ({ canvas, step }) => {
    const userEvent = await realUserEvent()
    const slider = canvas.getByRole('slider', { name: 'Opacity' })
    await step('disabled: it cannot be focused or changed', async () => {
      await expect(slider).toBeDisabled()
      slider.focus()
      await expect(slider).not.toHaveFocus()
      await userEvent.tab()
      await expect(slider).not.toHaveFocus()
      await userEvent.keyboard('{ArrowRight}')
      await expect(slider).toHaveValue('60')
    })
    await step('disabled: it renders at 50 % opacity', async () => {
      await expect(getComputedStyle(slider).opacity).toBe('0.5')
    })
  },
}

export const FillShown: Story = {
  render: () => '<input class="ui-slider" type="range" min="0" max="100" value="60" aria-label="Opacity" style="width: 240px">',
  play: async ({ canvas, step }) => {
    const slider = canvas.getByRole('slider', { name: 'Opacity' }) as HTMLInputElement
    const handle = enhance(slider)
    await step('fill-shown: the filled part of the track runs in the accent color to where the value is', async () => {
      // The gradient serializes its colors like a computed color does, so the probe reads the
      // tokens off a styled element instead of the raw custom property values.
      const probe = document.createElement('span')
      probe.style.display = 'none'
      probe.style.color = 'var(--ui-color-accent)'
      probe.style.backgroundColor = 'var(--ui-color-track)'
      document.body.append(probe)
      const accent = getComputedStyle(probe).color
      const track = getComputedStyle(probe).backgroundColor
      probe.remove()
      const style = getComputedStyle(slider)
      await expect(style.backgroundImage).toContain('linear-gradient')
      await expect(style.backgroundImage).toContain(accent)
      await expect(style.backgroundImage).toContain(track)
      await expect(style.backgroundImage).toContain('60%')
    })
    await step('fill-shown: the fill follows a value changed in script after sync()', async () => {
      slider.value = '30'
      await expect(getComputedStyle(slider).backgroundImage).toContain('60%')
      handle.sync()
      await expect(getComputedStyle(slider).backgroundImage).toContain('30%')
    })
  },
}

export const FormValue: Story = {
  render: () => `
    <form>
      <input class="ui-slider" type="range" min="0" max="100" value="60" name="opacity" aria-label="Opacity" style="width: 240px">
      <button>Submit</button>
    </form>`,
  play: async ({ canvas, step }) => {
    const slider = canvas.getByRole('slider', { name: 'Opacity' })
    const form = slider.closest('form')!
    let submitted: string | null = null
    form.addEventListener('submit', event => {
      event.preventDefault()
      submitted = String(new FormData(form).get('opacity'))
    })
    await step('form-value: the submitted FormData carries the value under the name', async () => {
      form.requestSubmit()
      expect(submitted).toBe('60')
    })
  },
}
