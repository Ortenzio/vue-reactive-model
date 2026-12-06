import { defineReactiveModel } from '../src/index.js'
import { ref } from 'vue'

const createCounter = defineReactiveModel({
  state: (count: number = 0) => ({
    count,
    label: 'Counter'
  }),

  getters: {
    double () {
      return this.count * 2
    },

    quadruple (): number {
      return this.double * 2
    }
  },

  actions: {
    increment (amount = 1) {
      this.count += amount
      return this.count
    },

    reset () {
      this.count = 0
    }
  }
})

const counter = createCounter(10)

// State inference
const count: number = counter.count
const label: string = counter.label

// Getter inference
const double: number = counter.double
const quadruple: number = counter.quadruple

// Action inference
const result: number = counter.increment(2)

counter.increment()
counter.reset()

// Optional constructor arguments
createCounter()

// Invalid constructor arguments
// @ts-expect-error
createCounter('10')

// Invalid state assignments
// @ts-expect-error
counter.count = '10'

// Read-only getters
// @ts-expect-error
counter.double = 20

// Invalid action arguments
// @ts-expect-error
counter.increment('2')

// Unknown properties
// @ts-expect-error
counter.nonexistent

// Unknown actions
// @ts-expect-error
counter.nonexistent()

// State-only models
const createState = defineReactiveModel({
  state: () => ({
    enabled: true
  })
})

const state = createState()
const enabled: boolean = state.enabled

// Ref unwrapping
const createRefModel = defineReactiveModel({
  state: () => ({
    count: ref(0)
  })
})

const refModel = createRefModel()
const unwrapped: number = refModel.count

refModel.count = 10

// @ts-expect-error
refModel.count = '10'

// Required constructor arguments
const createUser = defineReactiveModel({
  state: (name: string, cats: number) => ({
    name,
    cats
  })
})

createUser('Nicholas', 1)

// @ts-expect-error
createUser()

// @ts-expect-error
createUser('Nicholas')

// @ts-expect-error
createUser('Nicholas', '1')