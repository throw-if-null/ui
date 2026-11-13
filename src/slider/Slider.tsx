import type { ComponentProps } from 'react'
import { Slider as BaseSlider } from '@base-ui/react/slider'
import { withBaseClass } from '../class-name/withBaseClass'

export interface SliderProps extends ComponentProps<typeof BaseSlider.Root> {
  /** Accessible name of each thumb. Required when no visible label names the slider. */
  thumbLabel?: string
}

/** Renders one thumb per value in `value` or `defaultValue`. */
export function Slider({ thumbLabel, className, ...props }: SliderProps) {
  const values = Array.isArray(props.value) ? props.value : Array.isArray(props.defaultValue) ? props.defaultValue : [0]
  return (
    <BaseSlider.Root className={withBaseClass('ui-slider', className)} {...props}>
      <BaseSlider.Control className="ui-slider-control">
        <BaseSlider.Track className="ui-slider-track">
          <BaseSlider.Indicator className="ui-slider-indicator" />
          {values.map((_, index) => (
            <BaseSlider.Thumb key={index} index={index} aria-label={thumbLabel} className="ui-slider-thumb" />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  )
}
