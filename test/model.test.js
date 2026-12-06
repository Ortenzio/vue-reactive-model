import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isReactive, watchEffect, nextTick } from 'vue'
import { defineReactiveModel } from '../src/index.js'

const createCounter = defineReactiveModel({
  state: (count = 0) => ({
    count,
    nested: {
      value: 1
    }
  }),
  getters: {
    double() { return this.count * 2 },
    quadruple() { return this.double * 2 },
    nestedValue() { return this.nested.value }
  },
  actions: {
    increment(amount = 1) {
      return this.count += amount
    },
    incrementTwice() {
      this.increment()
      this.increment()
    }
  }
})

test('constructor arguments and reactive state', () => {
  const model = createCounter(10)

  assert.ok(isReactive(model))
  assert.equal(model.count, 10)
  assert.equal(createCounter().count, 0)
})

test('instances are isolated, including nested state', () => {
  const a = createCounter()
  const b = createCounter()

  a.increment()
  a.nested.value = 9
  assert.equal(b.count, 0)
  assert.equal(b.nested.value, 1)
})

test('chained getters and direct mutation', () => {
  const model = createCounter(2)

  assert.equal(model.quadruple, 8)
  model.count = 3
  assert.equal(model.quadruple, 12)
  model.nested.value = 5
  assert.equal(model.nestedValue, 5)
})

test('getters are lazy, cached and dependency-sensitive', () => {
  let calls = 0

  const create = defineReactiveModel({
    state: () => ({
      x: 1,
      y: 2
    }),
    getters: {
      result() {
        calls++;
        return this.x * 2
      }
    }
  })

  const model = create()

  assert.equal(calls, 0)
  assert.equal(model.result, 2)
  assert.equal(model.result, 2)
  model.y++
  assert.equal(model.result, 2)
  assert.equal(calls, 1)
  model.x++
  assert.equal(model.result, 4)
  assert.equal(calls, 2)
})

test('actions retain this, arguments and return values', () => {
  const model = createCounter()
  const { increment } = model

  assert.equal(increment(3), 3)
  model.incrementTwice()
  assert.equal(model.count, 5)
})

test('Vue effects observe model getters', async () => {
  const model = createCounter()
  const values = []
  const stop = watchEffect(() => values.push(model.double))

  try {
    model.increment()
    await nextTick()
    assert.deepEqual(values, [0, 2])
  } finally {
    stop()
  }
})

test('getters are read-only and actions non-enumerable', () => {
  const model = createCounter()

  assert.throws(() => { model.double = 99 }, TypeError)
  assert.ok(Object.keys(model).includes('double'))
  assert.ok(!Object.keys(model).includes('increment'))
})

test('rejects collisions between state, getters and actions', () => {
  assert.throws(() => defineReactiveModel({
    state: () => ({
      x: 1
    }),
    getters: {
      x () {}
    }
  })(), /Duplicate/)

  assert.throws(() => defineReactiveModel({
    state: () => ({}),
    getters: { x () { } },
    actions: { x () { } }
  })(), /Duplicate/)
})

test('state-only models work', () => {
  const model = defineReactiveModel({
    state: () => ({
      x: 1
    })
  })()
  assert.equal(model.x, 1)
})

test('actions can call other actions', () => {
  const create = defineReactiveModel({
    state: () => ({ count: 0 }),

    actions: {
      increment () {
        this.count++
      },

      incrementTwice() {
        this.increment()
        this.increment()
      }
    }
  })

  const model = create()

  model.incrementTwice()

  assert.equal(model.count, 2)
})

test('getters track conditional dependencies', () => {
  let evaluations = 0

  const create = defineReactiveModel({
    state: () => ({
      a: 1,
      b: 2,
      useA: true
    }),

    getters: {
      selected () {
        evaluations++
        return this.useA ? this.a : this.b
      }
    }
  })

  const model = create()

  assert.equal(model.selected, 1)
  assert.equal(evaluations, 1)

  model.b = 10

  assert.equal(model.selected, 1)
  assert.equal(evaluations, 1)

  model.useA = false

  assert.equal(model.selected, 10)
  assert.equal(evaluations, 2)
})

test('actions retain context when destructured', () => {
  const create = defineReactiveModel({

    state: () => ({
      count: 0
    }),

    actions: {
      increment () {
        this.count++
      }
    }
  })

  const model = create()
  const { increment } = model

  increment()
  assert.equal(model.count, 1)
})

test('async actions retain model context', async () => {
  const create = defineReactiveModel({
    state: () => ({
      count: 0
    }),

    actions: {
      async increment () {
        await Promise.resolve()
        this.count++
        return this.count
      }
    }
  })

  const model = create()

  assert.equal(await model.increment(), 1)
  assert.equal(model.count, 1)
})

test('models can contain other reactive models', () => {
  const createCounter = defineReactiveModel({
    state: () => ({
      count: 0
    })
  })

  const create = defineReactiveModel({

    state: () => ({
      counter: createCounter()
    }),

    getters: {
      total() {
        return this.counter.count
      }
    }
  })

  const model = create()

  assert.equal(model.total, 0)
  model.counter.count = 10
  assert.equal(model.total, 10)
})