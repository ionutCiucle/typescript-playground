// ─────────────────────────────────────────────────────────────────────────────
// TYPESCRIPT GENERICS
// ─────────────────────────────────────────────────────────────────────────────

// Generics let you write code that works with multiple types while keeping
// full type safety. Instead of hardcoding a specific type (or falling back
// to `any`), you introduce a TYPE PARAMETER — a placeholder filled in at
// the call site or usage site.
//
// Think of it like a function argument, but for types.


// ─── 1. THE PROBLEM GENERICS SOLVE ───────────────────────────────────────────

// Without generics you'd have to duplicate code per type:
function getFirstNumber(arr: number[]): number { return arr[0]; }
function getFirstString(arr: string[]): string { return arr[0]; }

// Or lose type safety by using `any`:
function getFirstAny(arr: any[]): any { return arr[0]; } // bad — return type is `any`

// Generics let you write it once and stay type-safe:
function getFirst<T>(arr: T[]): T {
  return arr[0];
}

const n = getFirst([1, 2, 3]);       // T inferred as number → n: number
const s = getFirst(["a", "b", "c"]); // T inferred as string → s: string


// ─── 2. GENERIC FUNCTIONS ────────────────────────────────────────────────────

// Type parameters sit between < > before the parameter list.
// You can name them anything, but T, U, K, V are conventional.

function identity<T>(value: T): T {
  return value;
}

// TypeScript infers T from the argument — no need to specify it manually:
const num = identity(42);        // T = number
const str = identity("hello");   // T = string

// You can also specify T explicitly when inference doesn't work:
const explicit = identity<boolean>(true);


// ─── 3. MULTIPLE TYPE PARAMETERS ─────────────────────────────────────────────

function pair<A, B>(first: A, second: B): [A, B] {
  return [first, second];
}

const p = pair("age", 30);        // → [string, number]
const q = pair(true, [1, 2, 3]);  // → [boolean, number[]]


function swap<A, B>(tuple: [A, B]): [B, A] {
  return [tuple[1], tuple[0]];
}

const swapped = swap(["hello", 42]); // → [number, string]


// ─── 4. GENERIC ARROW FUNCTIONS ──────────────────────────────────────────────

const wrap = <T>(value: T): { value: T } => ({ value });

const wrapped = wrap(99);    // → { value: number }
const wrappedStr = wrap("x"); // → { value: string }


// ─── 5. GENERIC INTERFACES ───────────────────────────────────────────────────

interface Box<T> {
  contents: T;
  isEmpty: boolean;
}

const numberBox: Box<number> = { contents: 42, isEmpty: false };
const stringBox: Box<string> = { contents: "hello", isEmpty: false };

// Generics compose — a box of arrays of T:
const arrayBox: Box<string[]> = { contents: ["a", "b"], isEmpty: false };


// ─── 6. GENERIC TYPE ALIASES ─────────────────────────────────────────────────

type Maybe<T> = T | null | undefined;
type Pair<A, B> = { first: A; second: B };
type Callback<T> = (result: T) => void;

const maybeNumber: Maybe<number> = null;
const namePair: Pair<string, string> = { first: "John", second: "Doe" };
const onDone: Callback<string> = (msg) => console.log(msg);


// A practical alias — an API response wrapper:
type ApiResponse<T> = {
  data: T;
  status: number;
  error: string | null;
};

type User = { id: number; name: string };

const response: ApiResponse<User> = {
  data: { id: 1, name: "Alice" },
  status: 200,
  error: null,
};


// ─── 7. GENERIC CLASSES ──────────────────────────────────────────────────────

class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }
}

const numStack = new Stack<number>();
numStack.push(1);
numStack.push(2);
console.log(numStack.pop());  // → 2
// numStack.push("text");     // → TypeError: Argument of type 'string' is not
                              //   assignable to parameter of type 'number'

const strStack = new Stack<string>();
strStack.push("hello");
strStack.push("world");
console.log(strStack.peek()); // → "world"


// ─── 8. CONSTRAINTS — extends ────────────────────────────────────────────────
// Use `extends` to restrict which types T can be.
// This lets you access properties that only exist on certain types.

function getLength<T extends { length: number }>(value: T): number {
  return value.length; // safe — T is guaranteed to have .length
}

console.log(getLength("hello"));     // → 5  (string has .length)
console.log(getLength([1, 2, 3]));   // → 3  (array has .length)
// console.log(getLength(42));        // → Error: number has no .length


// Constrain T to the keys of another type using keyof:
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Alice", active: true };

const userName = getProperty(user, "name");    // → string
const userId   = getProperty(user, "id");      // → number
// getProperty(user, "missing");               // → Error: not a key of user


// ─── 9. DEFAULT TYPE PARAMETERS ──────────────────────────────────────────────
// Like default function arguments, but for types.

interface PaginatedResponse<T, Meta = Record<string, unknown>> {
  items: T[];
  meta: Meta;
}

// Using the default Meta type:
const page: PaginatedResponse<User> = {
  items: [{ id: 1, name: "Alice" }],
  meta: { total: 1 },
};

// Overriding the default:
type PageMeta = { total: number; page: number };
const typedPage: PaginatedResponse<User, PageMeta> = {
  items: [{ id: 1, name: "Alice" }],
  meta: { total: 1, page: 1 },
};


// ─── 10. PRACTICAL UTILITY — generic fetch wrapper ───────────────────────────
// A real-world pattern: wrap fetch so the return type matches what you expect.

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// Usage — the caller declares what shape they expect:
// const user = await fetchJson<User>("/api/users/1");
// user.name  ← TypeScript knows this is a string


// ─── SUMMARY ─────────────────────────────────────────────────────────────────
//
//  function fn<T>(arg: T): T           generic function
//  const fn = <T>(arg: T): T => ...    generic arrow function
//  interface Foo<T> { ... }            generic interface
//  type Foo<T> = ...                   generic type alias
//  class Foo<T> { ... }               generic class
//
//  <T extends SomeType>               constrain T to a subset of types
//  <K extends keyof T>                constrain K to the keys of T
//  <T = DefaultType>                  provide a default for T
//
//  Rule of thumb:
//  • Reach for generics whenever you find yourself writing the same
//    logic for two or more types, or when you're tempted to use `any`.
//  • Add constraints (extends) as soon as you need to access a property
//    on T — don't leave T unconstrained and cast.
