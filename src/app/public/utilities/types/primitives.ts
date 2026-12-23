/** A value a cell can print as it is, or nothing at all. */
export type Primitive = boolean | null | number | string | undefined;

/** A primitive that is really there. */
export type DefinedPrimitive = Exclude<Primitive, null | undefined>;
