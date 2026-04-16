// ─────────────────────────────────────────────────────────────────────────────
// VARIABLE HOISTING — var vs let vs const
// ─────────────────────────────────────────────────────────────────────────────

// "Hoisting" is JavaScript's behaviour of processing declarations before any
// code executes. The JS engine does a first pass over each scope, registers
// all declarations, and THEN runs the code top-to-bottom.
//
// What gets hoisted and how differs significantly between var, let, and const.


// ─── 1. var — HOISTED AND INITIALISED TO undefined ───────────────────────────
// var declarations are hoisted to the top of their enclosing FUNCTION scope
// (or global scope). They are initialised to `undefined` immediately, so you
// can read them before the line that assigns a value — you just get undefined.

console.log(a); // → undefined  (not a ReferenceError!)
var a = 10;
console.log(a); // → 10

// The engine sees the above as:
//
//   var a;           ← declaration hoisted, initialised to undefined
//   console.log(a);  → undefined
//   a = 10;          ← assignment stays in place
//   console.log(a);  → 10


// ─── 2. var IS FUNCTION-SCOPED, NOT BLOCK-SCOPED ─────────────────────────────
// A var inside an if-block or for-loop leaks out into the surrounding function.

function varScopeDemo() {
  if (true) {
    var blockVar = "I am var";
  }
  console.log(blockVar); // → "I am var"  (leaked out of the block!)
}
varScopeDemo();

// A classic gotcha with var in loops:
var funcs = [];
for (var i = 0; i < 3; i++) {
  funcs.push(() => i); // all closures share the SAME var i
}
console.log(funcs[0]()); // → 3  (not 0!)
console.log(funcs[1]()); // → 3
console.log(funcs[2]()); // → 3


// ─── 3. let — HOISTED BUT NOT INITIALISED (Temporal Dead Zone) ───────────────
// let is hoisted to the top of its BLOCK scope, but it is NOT initialised.
// Accessing it before its declaration throws a ReferenceError.
// The region between the start of the block and the declaration is called the
// Temporal Dead Zone (TDZ).

{
  // TDZ starts here for `b`
  try {
    console.log(b); // → ReferenceError: Cannot access 'b' before initialization
  } catch (e) {
    console.log("TDZ caught:", e.message);
  }
  let b = 20; // TDZ ends here — b is now initialised
  console.log(b); // → 20
}

// let is BLOCK-scoped — it does not leak out of {} blocks:
if (true) {
  let blockLet = "I am let";
  console.log(blockLet); // → "I am let"
}
// console.log(blockLet); // → ReferenceError (out of scope)

// The loop closure problem is fixed with let because each iteration
// gets its own binding:
var letFuncs = [];
for (let j = 0; j < 3; j++) {
  letFuncs.push(() => j); // each closure captures its OWN j
}
console.log(letFuncs[0]()); // → 0
console.log(letFuncs[1]()); // → 1
console.log(letFuncs[2]()); // → 2


// ─── 4. const — SAME AS let BUT MUST BE INITIALISED AND CANNOT BE REASSIGNED ─
// const has the same block scope and TDZ behaviour as let.
// The difference: the binding cannot be reassigned after declaration.

const PI = 3.14159;
// PI = 3; // → TypeError: Assignment to constant variable

// IMPORTANT: const does not make the VALUE immutable — only the BINDING.
// Objects and arrays declared with const can still be mutated:

const person = { name: "Alice" };
person.name = "Bob";       // ✓ mutating the object is fine
console.log(person.name);  // → "Bob"

// person = {};  // → TypeError: reassigning the binding is not allowed

const nums = [1, 2, 3];
nums.push(4);              // ✓ mutating the array is fine
console.log(nums);         // → [1, 2, 3, 4]


// ─── 5. FUNCTION HOISTING ─────────────────────────────────────────────────────
// Function DECLARATIONS are fully hoisted — both the name and the body.
// You can call them before they appear in the source.

console.log(add(2, 3)); // → 5  (works fine)

function add(x, y) {
  return x + y;
}

// Function EXPRESSIONS (including arrow functions) are NOT fully hoisted.
// If stored in a var, the variable is hoisted as undefined.
// If stored in a let/const, it's in the TDZ.

try {
  console.log(multiply(2, 3)); // → TypeError or ReferenceError
} catch (e) {
  console.log("function expression not hoisted:", e.message);
}

var multiply = (x, y) => x * y;


// ─── 6. QUICK COMPARISON TABLE ───────────────────────────────────────────────
//
//  Feature                  │  var          │  let          │  const
//  ─────────────────────────┼───────────────┼───────────────┼───────────────
//  Scope                    │  function     │  block        │  block
//  Hoisted                  │  yes          │  yes (TDZ)    │  yes (TDZ)
//  Initialised on hoist     │  undefined    │  no           │  no
//  Can be reassigned        │  yes          │  yes          │  no
//  Can be redeclared        │  yes          │  no           │  no
//  Temporal Dead Zone       │  no           │  yes          │  yes
//
//
// ─── RULE OF THUMB ───────────────────────────────────────────────────────────
//  • Prefer const by default.
//  • Use let when you need to reassign (loop counter, accumulator, etc.).
//  • Avoid var — its function scope and lack of TDZ make bugs easy to hide.
