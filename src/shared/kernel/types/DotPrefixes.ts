export type DotPrefixes<T> = {
  [K in keyof T & string]: T[K] extends string
    ? never
    : K | `${K}.${DotPrefixes<T[K]>}`;
}[keyof T & string];
