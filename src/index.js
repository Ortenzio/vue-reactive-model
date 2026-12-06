import { reactive, computed } from 'vue'

/**
 * Define a factory for independent reactive models.
 *
 * @type {typeof import('./index.d.ts').defineReactiveModel}
 */
export function defineReactiveModel ({ 
  state, 
  getters = {},
  actions = {}
}) {

  return (...args) => {
    const model = reactive(state(...args))

    for (const [key, getter] of Object.entries(getters)) {

      if (key in model) {
        throw new Error(`Duplicate model property: ${key}`)
      }

      const value = computed(() => getter.call(model))

      Object.defineProperty(model, key, {
        enumerable: true,
        get: () => value.value
      })
    }

    for (const [key, action] of Object.entries(actions)) {

      if (key in model) {
        throw new Error(`Duplicate model property: ${key}`)
      }

      Object.defineProperty(model, key, {
        value: action.bind(model)
      })
    }

    return /** @type {any} */ (model)
  }
}
