// ─────────────────────────────────────────────────────────────────────────────
// setTimeout vs setInterval
// ─────────────────────────────────────────────────────────────────────────────

// Both schedule code to run in the future, but they differ in one key way:
//
//   setTimeout  — runs the callback ONCE after a delay
//   setInterval — runs the callback REPEATEDLY at a fixed interval
//
// Both return a numeric ID you can pass to clearTimeout / clearInterval
// to cancel the scheduled work before it fires.


// ─── 1. setTimeout — RUN ONCE AFTER A DELAY ──────────────────────────────────

console.log("before setTimeout");

const timeoutId = setTimeout(() => {
  console.log("setTimeout fired after ~200ms");
}, 200);

console.log("after setTimeout (sync, runs immediately)");

// Cancel a timeout before it fires:
const cancelledId = setTimeout(() => {
  console.log("you will never see this");
}, 500);

clearTimeout(cancelledId); // cancelled — callback never runs


// ─── 2. setInterval — RUN REPEATEDLY ─────────────────────────────────────────

let tickCount = 0;

const intervalId = setInterval(() => {
  tickCount++;
  console.log(`setInterval tick #${tickCount}`);

  if (tickCount === 3) {
    clearInterval(intervalId); // stop after 3 ticks
    console.log("interval cleared");
  }
}, 100);


// ─── 3. THE DELAY IS A MINIMUM, NOT A GUARANTEE ──────────────────────────────
// As seen in event-loop-explained.js, timer callbacks sit in the macrotask
// queue. They only run once the call stack and microtask queue are empty.
// Long-running sync code pushes the actual fire time further into the future.

setTimeout(() => {
  console.log("this fired late because of blocking work below");
}, 50);

// Block the call stack for longer than the timeout delay
const t = Date.now();
while (Date.now() - t < 150) {} // block for 150ms


// ─── 4. DRIFT — THE KEY PROBLEM WITH setInterval ─────────────────────────────
// setInterval schedules each callback a fixed number of ms from the PREVIOUS
// SCHEDULE TIME — not from when the callback actually finished running.
// If the callback itself takes time (or the call stack was busy), the next
// tick fires sooner than expected relative to the end of the last one,
// causing the intervals to "drift" and potentially overlap.

function slowCallback() {
  // simulate work that takes ~80ms inside a 100ms interval
  const s = Date.now();
  while (Date.now() - s < 80) {}
}

let driftCount = 0;
let lastFire = Date.now();

const driftInterval = setInterval(() => {
  const now = Date.now();
  const gap = now - lastFire; // ideally always ~100ms
  lastFire = now;
  driftCount++;
  console.log(`drift tick #${driftCount} — actual gap: ${gap}ms`);
  slowCallback();            // takes 80ms, leaving only ~20ms until next tick

  if (driftCount === 3) clearInterval(driftInterval);
}, 100);


// ─── 5. RECURSIVE setTimeout — THE FIX FOR DRIFT ─────────────────────────────
// Schedule the NEXT call only after the current one finishes.
// The next delay starts counting from the end of the callback, not the start,
// so the gap between executions stays consistent.

let recursiveCount = 0;
let recursiveLastFire = Date.now();

function recursiveTick() {
  const now = Date.now();
  const gap = now - recursiveLastFire;
  recursiveLastFire = now;
  recursiveCount++;
  console.log(`recursive tick #${recursiveCount} — actual gap: ${gap}ms`);
  slowCallback(); // same 80ms of work

  if (recursiveCount < 3) {
    setTimeout(recursiveTick, 100); // schedule next AFTER this one finishes
  } else {
    console.log("recursive timer done");
  }
}

setTimeout(recursiveTick, 300); // start after drift demo has run


// ─── 6. PASSING ARGUMENTS TO THE CALLBACK ────────────────────────────────────
// Both functions accept extra arguments after the delay that are forwarded
// to the callback.

setTimeout((who, times) => {
  console.log(`hello ${who}, called ${times} time(s)`);
}, 50, "world", 1);


// ─── 7. setTimeout(fn, 0) — DEFER TO END OF CURRENT TASK ─────────────────────
// A delay of 0 does NOT mean "run immediately". It means "run as soon as the
// call stack and microtask queue are empty" — i.e. after the current task.

console.log("sync A");
setTimeout(() => console.log("macrotask — setTimeout 0"), 0);
Promise.resolve().then(() => console.log("microtask — Promise"));
console.log("sync B");

// Output order:
//   sync A
//   sync B
//   microtask — Promise      ← microtasks drain first
//   macrotask — setTimeout 0 ← then the macrotask


// ─── SUMMARY ─────────────────────────────────────────────────────────────────
//
//  setTimeout(fn, delay)        run fn ONCE after delay ms
//  clearTimeout(id)             cancel a pending setTimeout
//
//  setInterval(fn, interval)    run fn repeatedly every interval ms
//  clearInterval(id)            stop a running setInterval
//
//  Key differences:
//  • setTimeout fires once; setInterval fires until cleared
//  • setInterval can drift if the callback takes longer than the interval
//  • Recursive setTimeout avoids drift by scheduling from the callback's end
//  • The delay/interval is always a minimum — a busy call stack delays firing
//
//  Rule of thumb:
//  • Use setTimeout for one-off delays or retry logic
//  • Use recursive setTimeout instead of setInterval when the callback
//    does meaningful work, to avoid overlapping or drifting calls
//  • Use setInterval only for lightweight, predictable, fixed-rate ticks
