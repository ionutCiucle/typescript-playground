// ─────────────────────────────────────────────────────────────────────────────
// PROMISES IN JAVASCRIPT
// ─────────────────────────────────────────────────────────────────────────────

// A Promise is an object that represents the eventual completion (or failure)
// of an asynchronous operation. It can be in one of three states:
//   - pending   : initial state, not yet settled
//   - fulfilled : the operation completed successfully
//   - rejected  : the operation failed


// ─── 1. CREATING A PROMISE ───────────────────────────────────────────────────

const myPromise = new Promise((resolve, reject) => {
  const success = true;

  if (success) {
    resolve("Operation succeeded!"); // moves to fulfilled
  } else {
    reject(new Error("Operation failed!")); // moves to rejected
  }
});


// ─── 2. CONSUMING A PROMISE ──────────────────────────────────────────────────

myPromise
  .then((value) => {
    // called when the promise is fulfilled
    console.log("then:", value); // → "Operation succeeded!"
  })
  .catch((err) => {
    // called when the promise is rejected
    console.error("catch:", err.message);
  })
  .finally(() => {
    // always called, regardless of outcome
    console.log("finally: done");
  });


// ─── 3. CHAINING .then() ─────────────────────────────────────────────────────
// Each .then() returns a new promise, so you can chain them.
// The return value of one .then() becomes the input to the next.

Promise.resolve(1)
  .then((n) => n + 1)   // 2
  .then((n) => n * 3)   // 6
  .then((n) => console.log("chained result:", n)); // → 6


// ─── 4. SIMULATING ASYNC WORK ────────────────────────────────────────────────

function fetchData(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) {
        resolve({ id, name: "Item " + id });
      } else {
        reject(new Error("Invalid id"));
      }
    }, 500); // simulates a network delay
  });
}

fetchData(42)
  .then((data) => console.log("fetched:", data))
  .catch((err) => console.error("error:", err.message));


// ─── 5. async / await — SYNTACTIC SUGAR OVER PROMISES ────────────────────────
// async functions always return a promise.
// await pauses execution inside the async function until the promise settles.

async function main() {
  try {
    const data = await fetchData(7);
    console.log("async/await result:", data);
  } catch (err) {
    console.error("async/await error:", err.message);
  }
}

main();


// ─── 6. RUNNING PROMISES IN PARALLEL ─────────────────────────────────────────

// Promise.all — waits for ALL to fulfill; rejects if ANY rejects
Promise.all([fetchData(1), fetchData(2), fetchData(3)])
  .then((results) => console.log("Promise.all:", results))
  .catch((err) => console.error("Promise.all error:", err.message));

// Promise.allSettled — waits for ALL to settle (fulfilled OR rejected)
Promise.allSettled([fetchData(1), fetchData(-1)])
  .then((results) => {
    results.forEach((r) => {
      if (r.status === "fulfilled") console.log("fulfilled:", r.value);
      else console.log("rejected:", r.reason.message);
    });
  });

// Promise.race — resolves/rejects as soon as the FIRST one settles
Promise.race([fetchData(1), fetchData(2)])
  .then((winner) => console.log("Promise.race winner:", winner));

// Promise.any — resolves with the FIRST fulfilled; rejects only if ALL reject
Promise.any([fetchData(-1), fetchData(5)])
  .then((first) => console.log("Promise.any first success:", first))
  .catch(() => console.log("Promise.any: all rejected"));


// ─── SUMMARY ─────────────────────────────────────────────────────────────────
// new Promise((resolve, reject) => {...})  — create
// .then(onFulfilled)                       — handle success
// .catch(onRejected)                       — handle failure
// .finally(onSettled)                      — always runs
// async / await                            — cleaner syntax for the same thing
// Promise.all / allSettled / race / any    — combinators for multiple promises
