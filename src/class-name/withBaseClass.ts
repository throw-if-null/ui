type StateClassName<State> = (state: State) => string | undefined

// Every component keeps its own base class and accepts the consumer's className, which Base UI
// allows to be a string or a function of the component state. One implementation keeps that part
// of the public contract identical across components.
export function withBaseClass(base: string, className: string | undefined): string
export function withBaseClass<State>(
  base: string,
  className: string | StateClassName<State> | undefined,
): string | ((state: State) => string)
export function withBaseClass<State>(
  base: string,
  className: string | StateClassName<State> | undefined,
): string | ((state: State) => string) {
  if (typeof className === 'function') return (state: State) => join(base, className(state))
  return join(base, className)
}

function join(base: string, extra: string | undefined): string {
  return extra ? `${base} ${extra}` : base
}
