import type { ComponentProps, ReactNode } from 'react'
import { withBaseClass } from '../class-name/withBaseClass'

export interface InputGroupProps extends ComponentProps<'div'> {
  /** Shown before the input. It is decorative and hidden from assistive technology. */
  icon: ReactNode
}

/** Frames one `Input` with a leading icon, for example a search field. */
export function InputGroup({ icon, className, children, ...props }: InputGroupProps) {
  return (
    <div className={withBaseClass('ui-input-group', className)} {...props}>
      <span className="ui-input-group-icon" aria-hidden="true">{icon}</span>
      {children}
    </div>
  )
}
