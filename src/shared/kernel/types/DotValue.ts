export type DotValue<
  T,
  P extends string,
> = P extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? DotValue<T[Head], Rest>
    : never
  : P extends keyof T
    ? T[P]
    : never;
