/**
 * What kind of mistake a `YesteryearError` reports:
 *
 * - `invalid-markup`: a supplied element, or a part the component requires, is missing or wrong.
 * - `invalid-argument`: an option is out of range.
 * - `invalid-state`: the element is already enhanced, or the handle is destroyed.
 */
export type YesteryearErrorCategory = 'invalid-markup' | 'invalid-argument' | 'invalid-state'

/**
 * Identifies one failure: the name of the component that owns the code, a slash, and the reason,
 * for example `toggle/not-a-button`. Each component documents the codes it raises.
 * `YesteryearErrorCode<'toggle'>` is a code of the Toggle component.
 */
export type YesteryearErrorCode<Component extends string = string> = `${Component}/${string}`

/**
 * The error the native API raises when a caller supplies wrong markup or a wrong option, or uses an
 * element or a handle in the wrong state. A `create*` function raises it before it changes the DOM,
 * so a failed call leaves the markup as it was. The package never logs it: the caller presents it.
 *
 * Branch on `category` and `code`. `message` is a non-empty explanation for a developer, and its
 * wording can change in any release.
 */
export class YesteryearError extends Error {
  override readonly name = 'YesteryearError'
  readonly category: YesteryearErrorCategory
  readonly code: YesteryearErrorCode

  constructor(category: YesteryearErrorCategory, code: YesteryearErrorCode, message: string) {
    super(message)
    this.category = category
    this.code = code
  }
}
