// ─────────────────────────────────────────────────────────────────────────────
// TYPE OPERATIONS IN TYPESCRIPT
// union · intersection · difference · mapped · conditional · template literals
// ─────────────────────────────────────────────────────────────────────────────


// ═══════════════════════════════════════════════════════════════════════════════
// 1. UNION  ( A | B )
// ═══════════════════════════════════════════════════════════════════════════════

// A union type means "this value can be A OR B (or more)".
// Think of it as set union — the combined members of all branches.

type StringOrNumber = string | number;

let id: StringOrNumber = 42;
id = "abc"; // also valid

// Unions are most useful for modelling real-world variance:
type Status = "idle" | "loading" | "success" | "error"; // string literal union

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

// ── Discriminated unions ───────────────────────────────────────────────────
// Add a shared literal "kind" / "type" / "tag" field so TypeScript can
// narrow automatically inside switch / if statements.

type Result<T> =
  | { ok: true;  value: T }
  | { ok: false; error: string };

function handleResult(result: Result<number>) {
  if (result.ok) {
    console.log("value:", result.value); // ✓ value exists here
  } else {
    console.log("error:", result.error); // ✓ error exists here
  }
}

// ── Narrowing a union ──────────────────────────────────────────────────────

function format(input: string | number | boolean): string {
  if (typeof input === "string")  return input.toUpperCase();
  if (typeof input === "number")  return input.toFixed(2);
  return String(input); // TypeScript knows input is boolean here
}


// ═══════════════════════════════════════════════════════════════════════════════
// 2. INTERSECTION  ( A & B )
// ═══════════════════════════════════════════════════════════════════════════════

// An intersection type means "this value must satisfy A AND B simultaneously".
// Think of it as set intersection — only members present in BOTH types.
// In practice it combines (merges) object types.

type Named   = { name: string };
type Aged    = { age: number };
type Person  = Named & Aged;  // must have both name AND age

const alice: Person = { name: "Alice", age: 30 }; // ✓
// const bad: Person = { name: "Bob" };            // ✗ missing age

// Useful for mixins / composing feature slices:
type Timestamps = { createdAt: Date; updatedAt: Date };
type SoftDelete = { deletedAt: Date | null };

type AuditedEntity = Person & Timestamps & SoftDelete;

// ── Conflicting fields collapse to never ──────────────────────────────────
// If both sides declare the same key with incompatible types, the result is
// never — no value can satisfy both at once.

type A = { id: string };
type B = { id: number };
type Conflict = A & B;       // Conflict.id is string & number → never


// ═══════════════════════════════════════════════════════════════════════════════
// 3. DIFFERENCE / EXCLUSION  ( Exclude, Omit )
// ═══════════════════════════════════════════════════════════════════════════════

// TypeScript has no native "set difference" operator, but the built-in utility
// types Exclude and Omit implement it for unions and objects respectively.

// ── Exclude<T, U> — remove union members ─────────────────────────────────
// Removes from union T the members that are assignable to U.

type Primitive  = string | number | boolean | null | undefined;
type Falsy      = false | 0 | "" | null | undefined;

type TruthyPrimitive = Exclude<Primitive, Falsy>;
//   → string | number | boolean  (null and undefined removed)

type WithoutString = Exclude<string | number | boolean, string>;
//   → number | boolean

// ── Extract<T, U> — keep only matching members (the opposite of Exclude) ──
type OnlyString = Extract<string | number | boolean, string>;
//   → string

type HttpSuccess = Extract<100|200|201|301|404|500, 200|201>;
//   → 200 | 201

// ── Omit<T, K> — remove keys from an object type ─────────────────────────
type User = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
};

type PublicUser = Omit<User, "passwordHash">;
//   → { id: number; name: string; email: string }

type UserPreview = Omit<User, "email" | "passwordHash">;
//   → { id: number; name: string }

// ── Pick<T, K> — keep only chosen keys (the opposite of Omit) ────────────
type UserCredentials = Pick<User, "email" | "passwordHash">;
//   → { email: string; passwordHash: string }


// ═══════════════════════════════════════════════════════════════════════════════
// 4. OTHER BUILT-IN UTILITY TYPES
// ═══════════════════════════════════════════════════════════════════════════════

// ── Partial<T> — make every property optional ─────────────────────────────
type UpdateUserDto = Partial<User>;
//   → { id?: number; name?: string; email?: string; passwordHash?: string }

function updateUser(id: number, patch: Partial<User>) { /* ... */ }
updateUser(1, { name: "Bob" }); // only supply changed fields

// ── Required<T> — make every property required (reverse of Partial) ───────
type Config = { host?: string; port?: number; ssl?: boolean };
type StrictConfig = Required<Config>;
//   → { host: string; port: number; ssl: boolean }

// ── Readonly<T> — prevent reassignment of any property ───────────────────
type ImmutableUser = Readonly<User>;
const u: ImmutableUser = { id: 1, name: "Alice", email: "a@b.com", passwordHash: "x" };
// u.name = "Bob"; // ✗ cannot assign to 'name' because it is a read-only property

// ── Record<K, V> — construct an object type with known keys ───────────────
type Scores = Record<string, number>;
const leaderboard: Scores = { alice: 99, bob: 87 };

type StatusMap = Record<Status, string>;
const labels: StatusMap = {
  idle:    "Waiting…",
  loading: "Loading…",
  success: "Done",
  error:   "Something went wrong",
};

// ── NonNullable<T> — remove null and undefined ────────────────────────────
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // → string

// ── ReturnType<T> — extract the return type of a function ─────────────────
function createUser() {
  return { id: 1, name: "Alice", createdAt: new Date() };
}
type CreatedUser = ReturnType<typeof createUser>;
//   → { id: number; name: string; createdAt: Date }

// ── Parameters<T> — extract the parameter types as a tuple ────────────────
function greet(name: string, age: number): string {
  return `Hi ${name}, you are ${age}`;
}
type GreetParams = Parameters<typeof greet>; // → [string, number]

// ── Awaited<T> — unwrap a Promise's resolved type ─────────────────────────
type Fetched = Awaited<Promise<User>>; // → User
type NestedFetched = Awaited<Promise<Promise<string>>>; // → string


// ═══════════════════════════════════════════════════════════════════════════════
// 5. MAPPED TYPES
// ═══════════════════════════════════════════════════════════════════════════════

// Iterate over a union of keys to build a new object type.
// Syntax:  { [K in KeyUnion]: ValueType }

// Re-implementing Partial from scratch:
type MyPartial<T> = { [K in keyof T]?: T[K] };

// Re-implementing Readonly from scratch:
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };

// Remove readonly from all properties:
type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// Remove optionality from all properties:
type Concrete<T> = { [K in keyof T]-?: T[K] };

// Transform values — e.g. wrap every field in a getter function:
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };
type UserGetters = Getters<Pick<User, "name" | "email">>;
//   → { getName: () => string; getEmail: () => string }


// ═══════════════════════════════════════════════════════════════════════════════
// 6. CONDITIONAL TYPES  ( T extends U ? X : Y )
// ═══════════════════════════════════════════════════════════════════════════════

// Conditional types select a type based on a type-level condition.

type IsString<T> = T extends string ? true : false;

type T1 = IsString<string>;  // → true
type T2 = IsString<number>;  // → false

// When T is a union, the condition distributes over each member:
type IsStringDistributed = IsString<string | number | boolean>;
//   → true | false | false  → boolean

// ── infer — extract a type from within another type ───────────────────────
// `infer` introduces a type variable you can capture during the check.

// Extract the element type of an array:
type ElementType<T> = T extends (infer E)[] ? E : never;

type E1 = ElementType<string[]>;       // → string
type E2 = ElementType<number[][]>;     // → number[]
type E3 = ElementType<boolean>;        // → never (not an array)

// Extract the resolved type of a Promise:
type Resolve<T> = T extends Promise<infer R> ? R : T;

type R1 = Resolve<Promise<string>>;    // → string
type R2 = Resolve<number>;             // → number (not a Promise, pass through)

// Extract the first parameter type of any function:
type FirstParam<T> = T extends (first: infer F, ...rest: any[]) => any ? F : never;

type FP = FirstParam<(x: number, y: string) => void>; // → number


// ═══════════════════════════════════════════════════════════════════════════════
// 7. TEMPLATE LITERAL TYPES
// ═══════════════════════════════════════════════════════════════════════════════

// Construct string literal types with the same backtick syntax as JS.

type Direction = "top" | "right" | "bottom" | "left";
type CSSProperty = `margin-${Direction}` | `padding-${Direction}`;
//   → "margin-top" | "margin-right" | ... | "padding-left"

type EventName<T extends string> = `on${Capitalize<T>}`;
type ClickEvent  = EventName<"click">;   // → "onClick"
type ChangeEvent = EventName<"change">;  // → "onChange"

// Combine with mapped types to build strongly-typed event maps:
type DOMEvents = "click" | "focus" | "blur";
type EventHandlers = { [K in DOMEvents as EventName<K>]?: () => void };
//   → { onClick?: () => void; onFocus?: () => void; onBlur?: () => void }


// ═══════════════════════════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════
//
//  OPERATION              SYNTAX / UTILITY          WHAT IT DOES
//  ─────────────────────────────────────────────────────────────────────────────
//  Union                  A | B                     value can be A or B
//  Intersection           A & B                     value must be A and B
//  Exclude (union diff)   Exclude<T, U>             remove U members from T
//  Extract (union keep)   Extract<T, U>             keep only U members in T
//  Omit (object diff)     Omit<T, K>                remove keys K from T
//  Pick (object keep)     Pick<T, K>                keep only keys K in T
//  Make optional          Partial<T>                all props become optional
//  Make required          Required<T>               all props become required
//  Make immutable         Readonly<T>               all props become readonly
//  Key-value object       Record<K, V>              object with keys K, values V
//  Strip null/undef       NonNullable<T>            remove null and undefined
//  Return type            ReturnType<F>             what a function returns
//  Parameter types        Parameters<F>             tuple of parameter types
//  Unwrap promise         Awaited<T>                resolved type of a Promise
//  Mapped type            { [K in keyof T]: ... }   transform every property
//  Conditional type       T extends U ? X : Y       type-level if/else
//  infer                  T extends (infer R)[]...  capture a type variable
//  Template literal       `prefix-${Union}`         build string literal types
