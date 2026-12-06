# vue-reactive-model

- Pinia's ergonomics.
- Composable's instance semantics.
- Vue's reactivity.
- Zero build steps.
- **~300 bytes** gzipped (excluding Vue)

Declarative, instantiable reactive models for Vue. State, getters and actions without global stores or component instances.

## Usage

```js
import { defineReactiveModel } from 'vue-reactive-model'

const createCounter = defineReactiveModel({
  state: (count = 0) => ({
    count
  }),
  getters: {
    double () {
      return this.count * 2
    }
  },
  actions: {
    increment () { 
      this.count++ 
    }
  }
})

const counter = createCounter(10)

console.log(counter.count) // 10
counter.increment() // 11
console.log(counter.double) // 22
```

Each factory call creates an independent reactive object. State must return a fresh, extensible plain object; shared nested references remain shared. Getters are lazy, cached, enumerable and read-only. Actions are bound to the model and non-enumerable. Use ordinary methods rather than arrow functions when accessing `this`.

Models can be used in Vue templates or passed through provide/inject. No registry, plugins, persistence or automatic serialization. Destructuring primitive state or getters loses reactivity; use the model directly. Getters are included in object enumeration and may be evaluated by serialization. Keep getters pure. Watchers created by consumers are their responsibility; this library does not manage external effects or resources.

## Development

Requires Node 20+ and Vue 3.5+.

```sh
npm install
npm test
npm pack --dry-run
```
