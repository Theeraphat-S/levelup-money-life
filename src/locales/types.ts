import type en from "./en";

/** Same keys as en.ts, any string values. */
type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type LocaleShape = Widen<typeof en>;
