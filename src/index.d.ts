import type { UnwrapNestedRefs } from 'vue'

type Method = (...args: any[]) => any
type Methods = Record<string, Method>

export type ReactiveModelGetters<G extends Methods> = {
  readonly [K in keyof G]: ReturnType<G[K]>
}

export type ReactiveModelInstance<
  S extends object,
  G extends Methods = {},
  A extends Methods = {}
> = UnwrapNestedRefs<S> & ReactiveModelGetters<G> & A

export type ReactiveModelFactory<
  P extends any[],
  S extends object,
  G extends Methods = {},
  A extends Methods = {}
> = (...args: P) => ReactiveModelInstance<S, G, A>

export interface ReactiveModelOptions<
  P extends any[],
  S extends object,
  G extends Methods = {},
  A extends Methods = {}
> {
  state: (...args: P) => S
  getters?: G & ThisType<ReactiveModelInstance<S, G, A>>
  actions?: A & ThisType<ReactiveModelInstance<S, G, A>>
}

export declare function defineReactiveModel<
  P extends any[],
  S extends object,
  G extends Methods = {},
  A extends Methods = {}
>(
  options: ReactiveModelOptions<P, S, G, A>
): ReactiveModelFactory<P, S, G, A>