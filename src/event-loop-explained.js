// ─────────────────────────────────────────────────────────────────────────────
// THE JAVASCRIPT EVENT LOOP
// ─────────────────────────────────────────────────────────────────────────────

// JavaScript is single-threaded: only one piece of code runs at a time.
// The event loop is the mechanism that lets JS handle asynchronous work
// without blocking — by deciding what to run next.
//
// The key components:
//
//   ┌─────────────────────────────────┐
//   │         Call Stack              │  ← where code actually executes
//   └─────────────────────────────────┘
//             │
//   ┌─────────────────────────────────┐
//   │       Web APIs / Node APIs      │  ← handle async work (timers, I/O…)
//   └─────────────────────────────────┘
//             │
//   ┌─────────────────────────────────┐
//   │       Microtask Queue           │  ← Promise callbacks, queueMicrotask
//   └─────────────────────────────────┘
//   ┌─────────────────────────────────┐
//   │       Macrotask Queue           │  ← setTimeout, setInterval, I/O
//   └─────────────────────────────────┘
//
// Event loop rule (one iteration = one "tick"):
//   1. Run everything currently on the Call Stack.
//   2. Drain the entire Microtask Queue (including any newly added microtasks).
//   3. Pick ONE task from the Macrotask Queue and push it onto the Call Stack.
//   4. Repeat from step 2.


// ─── 1. SYNCHRONOUS CODE RUNS FIRST ──────────────────────────────────────────
// Sync code goes straight onto the call stack and runs immediately.

console.log("1 — synchronous start");

setTimeout(() => console.log("2 — macrotask (setTimeout 0ms)"), 0);

Promise.resolve().then(() => console.log("3 — microtask (Promise)"));

console.log("4 — synchronous end");

// Output order:
//   1 — synchronous start
//   4 — synchronous end       ← sync finishes first
//   3 — microtask (Promise)   ← microtask queue drained before any macrotask
//   2 — macrotask (setTimeout 0ms)


// ─── 2. MICROTASKS VS MACROTASKS ─────────────────────────────────────────────
// Microtasks (higher priority) run after every task, before the next macrotask.
// Macrotasks (lower priority) are picked off one at a time.

setTimeout(() => console.log("macrotask A"), 0);
setTimeout(() => console.log("macrotask B"), 0);

Promise.resolve()
  .then(() => {
    console.log("microtask 1");
    // adding another microtask from inside a microtask — still runs before
    // any macrotask
    return Promise.resolve();
  })
  .then(() => console.log("microtask 2"));

// Output order:
//   microtask 1
//   microtask 2     ← entire microtask queue is drained first
//   macrotask A     ← then one macrotask at a time
//   macrotask B


// ─── 3. HOW setTimeout DELAY REALLY WORKS ────────────────────────────────────
// The delay is a *minimum* wait, not a guarantee. The callback sits in the
// macrotask queue and only runs once the call stack and microtask queue
// are both empty.

console.log("before heavy work");

setTimeout(() => console.log("timeout fired"), 0);

// Simulate blocking work — this keeps the call stack busy
const start = Date.now();
while (Date.now() - start < 100) {} // block for 100 ms

console.log("after heavy work"); // runs before the timeout callback

// Output order:
//   before heavy work
//   after heavy work   ← sync code finishes first no matter how long it takes
//   timeout fired      ← only now does the macrotask queue get a look in


// ─── 4. queueMicrotask — EXPLICIT MICROTASK ───────────────────────────────────
// A lower-level way to schedule a microtask without creating a Promise.

queueMicrotask(() => console.log("explicit microtask"));
setTimeout(() => console.log("macrotask after queueMicrotask"), 0);

// Output order:
//   explicit microtask
//   macrotask after queueMicrotask


// ─── 5. STARVATION — WATCH OUT FOR INFINITE MICROTASKS ───────────────────────
// Because microtasks are fully drained before any macrotask, an infinite
// microtask loop will starve macrotasks (and freeze the page/process).

function safeMicrotaskLoop(count, max) {
  if (count >= max) {
    console.log("microtask loop done after", max, "iterations");
    return;
  }
  // Each .then schedules another microtask — they all run before any macrotask
  Promise.resolve().then(() => safeMicrotaskLoop(count + 1, max));
}

safeMicrotaskLoop(0, 3); // safe because it terminates


// ─── 6. async/await AND THE EVENT LOOP ───────────────────────────────────────
// await yields control back to the event loop. Everything after an await
// is scheduled as a microtask when the awaited promise settles.

async function asyncExample() {
  console.log("async fn — before await");
  await Promise.resolve();            // suspends here, schedules continuation
  console.log("async fn — after await"); // runs as a microtask
}

console.log("before calling async fn");
asyncExample();
console.log("after calling async fn (sync, runs before await resumes)");

// Output order:
//   before calling async fn
//   async fn — before await
//   after calling async fn (sync, runs before await resumes)
//   async fn — after await   ← microtask, runs after current sync block


// ─── SUMMARY ─────────────────────────────────────────────────────────────────
//
//  Synchronous code       runs immediately on the call stack
//  Microtasks             Promise.then / queueMicrotask — run after every task,
//                         entire queue is drained before next macrotask
//  Macrotasks             setTimeout / setInterval / I/O — one per event loop tick
//  await                  suspends async fn; continuation is a microtask
//
//  Mental model for any async snippet:
//    1. Run sync code top-to-bottom.
//    2. Drain microtask queue (new microtasks added here run too).
//    3. Run one macrotask.
//    4. Go to 2.
