import { Primitive } from './primitives';

/** The keys of `T`, without `undefined` for its optional fields. */
export type KeysOf<T> = { [P in keyof T]: P }[keyof T];

/** The keys of `T` that a dotted path can hold, so no symbols or numbers. */
export type KeysOfString<T> = Extract<KeysOf<T>, string>;

/** Every dotted path into `T`, such as `address` and `address.city`. */
export type NestedKeysOfString<T> = T extends Primitive
  ? never
  : T extends null | undefined
    ? ''
    : | {
          [P in keyof T & string]: `${P}.${NestedKeysOfString<
            NonNullable<T[P]>
          >}`;
        }[keyof T & string]
      | KeysOfString<T>;

/** The dotted paths below one key of `T`. An array counts as its items. */
export type DeepNestedKeysOfString<T, P extends keyof T & string> =
  T[P] extends Array<infer Inner>
    ? `${P}.${NestedKeysOfString<Inner>}`
    : T[P] extends object
      ? `${P}.${NestedKeysOfString<T[P]>}`
      : never;
