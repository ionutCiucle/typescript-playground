// ─────────────────────────────────────────────────────────────────────────────
// CLOSURES IN JAVASCRIPT
// ─────────────────────────────────────────────────────────────────────────────

// A closure is a function that REMEMBERS the variables from the scope in which
// it was defined, even after that outer scope has finished executing.
//
// Every function in JavaScript forms a closure — it carries a reference to
// its surrounding lexical environment, not a snapshot copy of it.


// ─── 1. THE BASIC IDEA ───────────────────────────────────────────────────────

function outer() {
  const message = "hello from outer"; // lives in outer's scope

  function inner() {
    // inner has no `message` of its own, but it can see outer's scope
    console.log(message);
  }

  return inner; // return the function, NOT the result of calling it
}

const sayHello = outer(); // outer() finishes — its stack frame is gone
sayHello();               // → "hello from outer"
                          // `message` is still alive because inner holds a
                          // reference to it via the closure


// ─── 2. CLOSURES CAPTURE REFERENCES, NOT VALUES ──────────────────────────────
// The closed-over variable is shared — mutating it is visible everywhere.

function makeCounter() {
  let count = 0; // shared by all functions returned below

  return {
    increment() { count++; },
    decrement() { count--; },
    value()     { return count; },
  };
}

const counter = makeCounter();
counter.increment();
counter.increment();
counter.increment();
counter.decrement();
console.log(counter.value()); // → 2

// Each call to makeCounter() creates a FRESH closure with its own `count`:
const counterA = makeCounter();
const counterB = makeCounter();
counterA.increment();
counterA.increment();
counterB.increment();
console.log(counterA.value()); // → 2
console.log(counterB.value()); // → 1  (independent)


// ─── 3. THE CLASSIC var-IN-A-LOOP GOTCHA ─────────────────────────────────────
// Because closures capture references (not values), all iterations of a
// var-based loop share the SAME variable.

const varFuncs = [];
for (var i = 0; i < 3; i++) {
  varFuncs.push(() => i);
}
console.log(varFuncs[0]()); // → 3  (not 0!)
console.log(varFuncs[1]()); // → 3
console.log(varFuncs[2]()); // → 3
// By the time these run, the loop is done and i === 3.

// Fix 1 — use let (each iteration gets its own binding):
const letFuncs = [];
for (let j = 0; j < 3; j++) {
  letFuncs.push(() => j);
}
console.log(letFuncs[0]()); // → 0
console.log(letFuncs[1]()); // → 1
console.log(letFuncs[2]()); // → 2

// Fix 2 — use an IIFE to capture the current value in a new scope:
const iifeFuncs = [];
for (var k = 0; k < 3; k++) {
  iifeFuncs.push(((captured) => () => captured)(k));
}
console.log(iifeFuncs[0]()); // → 0
console.log(iifeFuncs[1]()); // → 1
console.log(iifeFuncs[2]()); // → 2


// ─── 4. IIFE — IMMEDIATELY INVOKED FUNCTION EXPRESSION ───────────────────────
// An IIFE creates a new scope instantly and runs it. Before ES modules and
// block scoping (let/const), this was the main way to avoid polluting the
// global scope.

const result = (function () {
  const privateData = "secret";
  return privateData.toUpperCase();
})();

console.log(result);        // → "SECRET"
// console.log(privateData) // → ReferenceError — not visible outside


// ─── 5. THE MODULE PATTERN — private state via closures ──────────────────────
// Closures are the foundation of the module pattern: expose a public API
// while keeping implementation details private.

function createBankAccount(initialBalance) {
  let balance = initialBalance; // private — nothing outside can touch this directly

  function validate(amount) {
    if (typeof amount !== "number" || amount <= 0) {
      throw new Error("Amount must be a positive number");
    }
  }

  return {
    deposit(amount) {
      validate(amount);
      balance += amount;
      console.log(`Deposited ${amount}. Balance: ${balance}`);
    },
    withdraw(amount) {
      validate(amount);
      if (amount > balance) throw new Error("Insufficient funds");
      balance -= amount;
      console.log(`Withdrew ${amount}. Balance: ${balance}`);
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createBankAccount(100);
account.deposit(50);        // → Deposited 50. Balance: 150
account.withdraw(30);       // → Withdrew 30. Balance: 120
console.log(account.getBalance()); // → 120
// account.balance          // → undefined — truly private


// ─── 6. PARTIAL APPLICATION — pre-filling arguments ──────────────────────────
// A closure can "remember" some arguments so you don't have to repeat them.

function multiply(x, y) {
  return x * y;
}

function partial(fn, ...presetArgs) {
  return function (...laterArgs) {
    return fn(...presetArgs, ...laterArgs); // closed over presetArgs
  };
}

const double = partial(multiply, 2);
const triple = partial(multiply, 3);

console.log(double(5));  // → 10
console.log(triple(5));  // → 15


// ─── 7. MEMOISATION — caching results via closure ────────────────────────────
// The cache lives in the closure — private, persistent across calls.

function memoize(fn) {
  const cache = {}; // closed over — survives between calls

  return function (...args) {
    const key = JSON.stringify(args);
    if (key in cache) {
      console.log("cache hit:", key);
      return cache[key];
    }
    console.log("computing:", key);
    cache[key] = fn(...args);
    return cache[key];
  };
}

function slowSquare(n) {
  // imagine this is expensive
  return n * n;
}

const fastSquare = memoize(slowSquare);
console.log(fastSquare(4));  // computing: [4]   → 16
console.log(fastSquare(4));  // cache hit: [4]   → 16
console.log(fastSquare(5));  // computing: [5]   → 25


// ─── 8. CLOSURES IN ASYNC CODE ───────────────────────────────────────────────
// Closures work seamlessly across async boundaries — the variable is still
// captured by reference even after a delay.

function startTimer(label) {
  const start = Date.now(); // closed over by the callback

  setTimeout(() => {
    const elapsed = Date.now() - start; // `start` still accessible
    console.log(`${label} took ~${elapsed}ms`);
  }, 100);
}

startTimer("timer A");
startTimer("timer B");
// Each call captures its own `start` — the two closures are independent.


// ─── SUMMARY ─────────────────────────────────────────────────────────────────
//
//  A closure = a function + a reference to its surrounding scope.
//
//  Key points:
//  • Every JS function is a closure.
//  • Closed-over variables are REFERENCES, not copies — mutations are shared.
//  • Each function call creates a NEW closure with its own environment.
//  • let/const in loops give each iteration its own binding; var does not.
//
//  Common patterns powered by closures:
//  • Counter / stateful objects     — private mutable state
//  • Module pattern                 — public API, private internals
//  • Partial application / currying — pre-filling function arguments
//  • Memoisation                    — persisting a cache between calls
//  • Async callbacks                — remembering context across time
