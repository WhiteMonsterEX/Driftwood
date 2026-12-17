const actions = ['grid', 'anchors', 'bounds', 'animate', 'light', 'near', 'out', 'in'] as const
export type Action = typeof actions[number]
const shortcuts: Record<string, Action> = {
  g: 'grid', a: 'anchors', b: 'bounds', p: 'animate', l: 'light', d: 'near',
  '-': 'out', '=': 'in', '+': 'in',
}

// Native buttons provide touch, pointer, space and enter activation.
export function bindControls(panel: HTMLElement, dispatch: (action: Action) => void) {
  const controller = new AbortController()
  const options = { signal: controller.signal }
  for (const action of actions) {
    panel.querySelector(`[data-action="${action}"]`)!.addEventListener('click', () => dispatch(action), options)
  }
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
    const action = shortcuts[event.key.toLowerCase()]
    if (action) {
      event.preventDefault()
      dispatch(action)
    }
  }, options)
  return () => controller.abort()
}
