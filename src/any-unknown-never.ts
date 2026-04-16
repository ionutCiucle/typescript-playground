// ─────────────────────────────────────────────────────────────────────────────
// any vs unknown vs never IN TYPESCRIPT
// ─────────────────────────────────────────────────────────────────────────────

// These three types sit at the extremes of the TypeScript type system:
//
//   any     — opt out of type checking entirely (escape hatch)
//   unknown — type-safe counterpart to any (must narrow before using)
//   never   — the empty type; a value that can never exist


// ═══════════════════════════════════════════════════════════════════════════════
// PART 1 — any
// ═══════════════════════════════════════════════════════════════════════════════

// `any` tells TypeScript "I don't care about this type — trust me".
// It is assignable TO any other type, and any other type is assignable TO it.
// TypeScript stops checking it entirely.

let a: any = 42;
a = "now a string"; // ✓ no error
a = { x: 1 };      // ✓ no error

// You can call anything on an `any` value without error — even nonsense:
a.foo.bar.baz();    // ✓ TypeScript allows it — runtime will likely explode
a[0][1][2];         // ✓ same — no compile-time protection

// `any` is contagious — it spreads to whatever it touches:
let b = a.someProperty; // b is also `any`
let c: number = a;      // ✓ assigns without error — even though a is a string

// When to use `any`:
// • Migrating a large JS codebase incrementally
// • Third-party code with no types and no @types package
// • As a last resort when the correct type is genuinely too complex
//
// Rule of thumb: treat `any` like a cast — use it sparingly, document why.


// ═══════════════════════════════════════════════════════════════════════════════
// PART 2 — unknown
// ═══════════════════════════════════════════════════════════════════════════════

// `unknown` is the type-safe alternative to `any`.
// Like `any`, any value can be assigned TO `unknown`.
// Unlike `any`, you cannot DO anything with an `unknown` value until
// you narrow it to a more specific type first.

let u: unknown = "hello";
u = 42;       // ✓ anything can be assigned to unknown
u = { x: 1 }; // ✓

// But you cannot use it without narrowing:
// console.log(u.toUpperCase()); // → Error: Object is of type 'unknown'
// let x: number = u;            // → Error: Type 'unknown' is not assignable to 'number'

// You MUST narrow first:

// Narrowing with typeof:
if (typeof u === "string") {
  console.log(u.toUpperCase()); // ✓ TypeScript knows u is string here
}

// Narrowing with instanceof:
u = new Date();
if (u instanceof Date) {
  console.log(u.toISOString()); // ✓ TypeScript knows u is Date here
}

// Narrowing with a type guard:
function isUser(value: unknown): value is { name: string; id: number } {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    "id" in value
  );
}

const data: unknown = { name: "Alice", id: 1 };
if (isUser(data)) {
  console.log(data.name); // ✓ safe — narrowed by the type guard
}

// A classic use-case: catch blocks
// In TypeScript 4+, caught errors are `unknown` (not `any`) by default
// when `useUnknownInCatchVariables` is enabled (included in `strict`).
try {
  JSON.parse("bad json{{{");
} catch (err: unknown) {
  // err is unknown — must narrow before accessing properties
  if (err instanceof Error) {
    console.log("message:", err.message); // ✓
  } else {
    console.log("unknown error:", String(err));
  }
}

// Another classic: a generic fetch wrapper that returns `unknown` forces
// callers to validate the shape before using it.
async function safeFetch(url: string): Promise<unknown> {
  const res = await fetch(url);
  return res.json();
}
// const result = await safeFetch("/api");
// result.name // → Error — must narrow first. This is the point.


// ─── any vs unknown side-by-side ─────────────────────────────────────────────
//
//  Question                            │  any  │  unknown
//  ────────────────────────────────────┼───────┼──────────
//  Can assign any value to it?         │  ✓    │  ✓
//  Can assign it to other types?       │  ✓    │  ✗ (needs narrowing)
//  Can call methods / access props?    │  ✓    │  ✗ (needs narrowing)
//  Type-safe?                          │  ✗    │  ✓
//  Use when...                         │  escaping types │  accepting arbitrary input safely


// ═══════════════════════════════════════════════════════════════════════════════
// PART 3 — never
// ═══════════════════════════════════════════════════════════════════════════════

// `never` represents a value that CANNOT exist.
// It is the "bottom type" — a subtype of every type, but no type is a
// subtype of it (except never itself).
//
// It appears in three main scenarios:
//   1. Functions that never return
//   2. Exhaustiveness checks in switch/if-else
//   3. Impossible intersections

// ── 3a. Functions that never return ──────────────────────────────────────────

// A function that always throws:
function fail(message: string): never {
  throw new Error(message);
}

// A function that loops forever:
function infiniteLoop(): never {
  while (true) {}
}

// Useful as a dead-code assertion — call fail() to tell TypeScript that
// a branch is unreachable, while also throwing at runtime:
function getStatusText(code: number): string {
  if (code === 200) return "OK";
  if (code === 404) return "Not Found";
  return fail(`Unhandled status code: ${code}`);
  // TypeScript is satisfied because fail() returns never,
  // which is assignable to string (never is a subtype of everything)
}

// ── 3b. Exhaustiveness checking ──────────────────────────────────────────────
// The most powerful use of `never`: ensuring every case of a union is handled.

type Shape =
  | { kind: "circle";    radius: number }
  | { kind: "rectangle"; width: number; height: number }
  | { kind: "triangle";  base: number;  height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return 0.5 * shape.base * shape.height;
    default:
      // If you add a new Shape variant and forget to handle it here,
      // TypeScript will error on this line because shape will no longer
      // be `never` — it will be the unhandled variant.
      const exhaustiveCheck: never = shape;
      return exhaustiveCheck;
  }
}

// Try adding  | { kind: "square"; side: number }  to Shape above —
// TypeScript will immediately flag the default branch as an error.

// ── 3c. Impossible intersections collapse to never ───────────────────────────

type StringAndNumber = string & number; // → never (no value can be both)

// Conditional types use never to filter unions:
type NonNullable<T> = T extends null | undefined ? never : T;

type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // → string

// ── 3d. never in union and intersection arithmetic ────────────────────────────

// never in a union is ignored (it contributes nothing):
type A = string | never;  // → string

// never in an intersection absorbs everything (nothing can satisfy it):
type B = string & never;  // → never


// ═══════════════════════════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════
//
//  Type      │ Represents                  │ Assignable from  │ Assignable to
//  ──────────┼─────────────────────────────┼──────────────────┼──────────────
//  any       │ "I give up on types"        │ everything       │ everything
//  unknown   │ "some type, check before use│ everything       │ only unknown/any
//  never     │ "this cannot exist"         │ never            │ everything
//
//  Mental model:
//  • any     → a wildcard that silences the compiler (use sparingly)
//  • unknown → a locked box — you can put anything in, but must inspect before
//              taking anything out
//  • never   → the empty set — useful to prove code paths are unreachable
//              and to enforce exhaustive handling of unions
//
//  Prefer unknown over any whenever you're dealing with truly arbitrary input
//  (API responses, JSON.parse, catch blocks, user input).
//  Use never to make impossible states compile-time errors, not runtime ones.
