/**
 * 25 JavaScript questions
 * type: "mcq" → exactly one correct answer
 *       "msq" → multiple correct answers
 *
 * correctOptions: array of 0-based indices into `options[]`
 * marks: 1 per question (partial credit: 0 for MSQ unless fully correct)
 */
const questions = [
  // ── SECTION 1: Basic JavaScript (Q1–Q5) ─────────────────────────────────────
  {
    id: 1,
    section: 'Basic JavaScript',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'What is the output of the following code?\n\n```js\nconsole.log(typeof null);\n```',
    options: ['"null"', '"undefined"', '"object"', '"boolean"'],
    correctOptions: [2],
    explanation:
      '`typeof null` returns "object" — a well-known JavaScript quirk inherited from the original implementation.',
  },
  {
    id: 2,
    section: 'Basic JavaScript',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What does the following snippet output?\n\n```js\nlet a = 1;\nlet b = a;\na = 2;\nconsole.log(b);\n```',
    options: ['2', '1', 'undefined', 'ReferenceError'],
    correctOptions: [1],
    explanation:
      'Primitives are copied by value. `b` holds the original value 1; reassigning `a` does not affect `b`.',
  },
  {
    id: 3,
    section: 'Basic JavaScript',
    type: 'msq',
    difficulty: 'medium',
    question:
      'Which of the following values are **falsy** in JavaScript? (Select all that apply)',
    options: ['0', '""', '"false"', 'null', 'undefined', 'NaN'],
    correctOptions: [0, 1, 3, 4, 5],
    explanation:
      'The falsy values in JS are: false, 0, "" (empty string), null, undefined, NaN, and 0n. "false" (a non-empty string) is truthy.',
  },
  {
    id: 4,
    section: 'Basic JavaScript',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is the output?\n\n```js\nconsole.log(0.1 + 0.2 === 0.3);\n```',
    options: ['true', 'false', 'NaN', 'TypeError'],
    correctOptions: [1],
    explanation:
      'Due to IEEE 754 floating-point representation, `0.1 + 0.2` evaluates to `0.30000000000000004`, not `0.3`.',
  },
  {
    id: 5,
    section: 'Basic JavaScript',
    type: 'msq',
    difficulty: 'medium',
    question:
      'Which statements about `var`, `let`, and `const` are **correct**? (Select all that apply)',
    options: [
      '`var` is function-scoped',
      '`let` is block-scoped',
      '`const` variables cannot be reassigned',
      '`const` objects are deeply immutable',
      '`var` declarations are hoisted and initialized to `undefined`',
    ],
    correctOptions: [0, 1, 2, 4],
    explanation:
      '`const` prevents reassignment of the binding but the object itself is still mutable. The other three statements are correct.',
  },

  // ── SECTION 2: DOM (Q6–Q15) ──────────────────────────────────────────────────
  {
    id: 6,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'Which method returns the **first** element matching a CSS selector?',
    options: [
      'document.querySelectorAll()',
      'document.getElementById()',
      'document.querySelector()',
      'document.getElementsByClassName()',
    ],
    correctOptions: [2],
    explanation:
      '`querySelector()` returns the first matching element or null. `querySelectorAll()` returns a NodeList of all matches.',
  },
  {
    id: 7,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'What is the correct order of DOM event propagation phases?',
    options: [
      'Capture → Target → Bubble',
      'Bubble → Target → Capture',
      'Target → Capture → Bubble',
      'Capture → Bubble → Target',
    ],
    correctOptions: [0],
    explanation:
      'Events travel: Capture phase (root → target) → Target phase → Bubble phase (target → root).',
  },
  {
    id: 8,
    section: 'DOM',
    type: 'msq',
    difficulty: 'medium',
    question:
      'Which of the following will **prevent the default browser behavior** of an event? (Select all that apply)',
    options: [
      'event.preventDefault()',
      'event.stopPropagation()',
      'return false inside an addEventListener callback',
      'return false inside an inline onclick handler',
      'event.stopImmediatePropagation()',
    ],
    correctOptions: [0, 3],
    explanation:
      '`preventDefault()` stops the default action. `return false` in an *inline* handler does both preventDefault and stopPropagation; inside `addEventListener` it does neither. `stopPropagation` stops bubbling, not the default.',
  },
  {
    id: 9,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What does the following code log?\n\n```js\nconst div = document.createElement("div");\ndiv.innerHTML = "<p>Hello</p>";\nconsole.log(div.childNodes.length);\n```',
    options: ['0', '1', '2', 'undefined'],
    correctOptions: [1],
    explanation:
      'A single `<p>` element is created inside the div, so `childNodes.length` is 1.',
  },
  {
    id: 10,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is **event delegation** and why is it useful?',
    options: [
      'Assigning the same listener to every child element individually',
      'Attaching a single listener to a parent to handle events from its children via bubbling',
      'Preventing events from bubbling up the DOM tree',
      'Firing a custom event from a child to its parent manually',
    ],
    correctOptions: [1],
    explanation:
      'Event delegation leverages bubbling: one listener on a parent handles events originating from any descendant, reducing memory usage and working for dynamically added children.',
  },
  {
    id: 11,
    section: 'DOM',
    type: 'msq',
    difficulty: 'medium',
    question:
      'Which of the following correctly **add or change** the class of a DOM element? (Select all that apply)',
    options: [
      'element.className = "active"',
      'element.classList.add("active")',
      'element.classList.toggle("active")',
      'element.setAttribute("class", "active")',
      'element.style.className = "active"',
    ],
    correctOptions: [0, 1, 2, 3],
    explanation:
      '`element.style.className` does not exist; the other four are all valid (though `className =` replaces all existing classes).',
  },
  {
    id: 12,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is the difference between `innerHTML` and `textContent`?',
    options: [
      'There is no difference; they are aliases',
      '`innerHTML` parses HTML tags; `textContent` treats everything as plain text',
      '`textContent` parses HTML tags; `innerHTML` treats everything as plain text',
      '`innerHTML` only works on form elements',
    ],
    correctOptions: [1],
    explanation:
      '`innerHTML` parses and renders HTML, creating a potential XSS surface. `textContent` sets raw text without parsing markup.',
  },
  {
    id: 13,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'Which method is used to **remove** an event listener?',
    options: [
      'element.detachEvent()',
      'element.removeEventListener()',
      'element.off()',
      'element.clearEventListener()',
    ],
    correctOptions: [1],
    explanation:
      '`removeEventListener(type, fn, options)` is the standard DOM method. The function reference must be the same object that was passed to `addEventListener`.',
  },
  {
    id: 14,
    section: 'DOM',
    type: 'msq',
    difficulty: 'hard',
    question:
      'Which of the following cause **layout/reflow** in the browser? (Select all that apply)',
    options: [
      'Reading `element.offsetHeight`',
      'Setting `element.style.color`',
      'Reading `element.getBoundingClientRect()`',
      'Setting `element.style.transform`',
      'Reading `element.scrollTop`',
    ],
    correctOptions: [0, 2, 4],
    explanation:
      'Reading geometry properties forces the browser to compute layout. `color` and `transform` do not cause reflow (transform uses the compositor). `scrollTop` reads scroll position which also triggers layout flush.',
  },
  {
    id: 15,
    section: 'DOM',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is the output of the following code when the button is clicked?\n\n```js\ndocument.querySelector("button").addEventListener("click", function () {\n  console.log(this);\n});\n```',
    options: [
      'The window object',
      'undefined',
      'The button element',
      'The document object',
    ],
    correctOptions: [2],
    explanation:
      'Inside a regular function used as a DOM event listener, `this` refers to the element the listener is attached to — the button.',
  },

  // ── SECTION 3: Async JS & Promises (Q16–Q25) ─────────────────────────────────
  {
    id: 16,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'What are the three states a Promise can be in?',
    options: [
      'waiting, resolved, failed',
      'pending, fulfilled, rejected',
      'idle, success, error',
      'open, closed, settled',
    ],
    correctOptions: [1],
    explanation:
      'A Promise is: pending (initial), fulfilled (operation succeeded), or rejected (operation failed). "Settled" means fulfilled or rejected.',
  },
  {
    id: 17,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What does the following code output?\n\n```js\nconsole.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");\n```',
    options: [
      'A D B C',
      'A D C B',
      'A B C D',
      'A C D B',
    ],
    correctOptions: [1],
    explanation:
      'Synchronous code runs first (A, D). Microtasks (Promise .then → C) run before macrotasks (setTimeout → B). So order is A → D → C → B.',
  },
  {
    id: 18,
    section: 'Async JS & Promises',
    type: 'msq',
    difficulty: 'hard',
    question:
      'Which of the following statements about `async/await` are **correct**? (Select all that apply)',
    options: [
      'An `async` function always returns a Promise',
      '`await` can be used outside an `async` function in top-level module scope',
      '`await` blocks the entire JavaScript thread',
      '`await` pauses execution of the current async function, not the whole thread',
      'Errors in an awaited promise must be caught with try/catch or .catch()',
    ],
    correctOptions: [0, 1, 3, 4],
    explanation:
      '`await` does not block the thread — it suspends the async function and lets other code run. Top-level await is valid in ES modules. The rest are correct.',
  },
  {
    id: 19,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What does `Promise.all([p1, p2, p3])` do when **one** of the promises rejects?',
    options: [
      'It waits for all promises to settle, then rejects with all errors',
      'It immediately rejects with the reason of the first rejected promise',
      'It ignores the rejection and resolves with the successful results',
      'It throws a synchronous error',
    ],
    correctOptions: [1],
    explanation:
      '`Promise.all` short-circuits on the first rejection. Use `Promise.allSettled` if you need all results regardless of failures.',
  },
  {
    id: 20,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'medium',
    question:
      'What is the difference between `Promise.race` and `Promise.any`?',
    options: [
      'They are identical',
      '`race` settles with the first settled promise (fulfilled or rejected); `any` resolves with the first fulfilled promise',
      '`any` settles with the first settled promise; `race` waits for all',
      '`race` only works with fulfilled promises',
    ],
    correctOptions: [1],
    explanation:
      '`race` resolves or rejects with the first settled result. `any` ignores rejections until all reject (then throws AggregateError), resolving with the first fulfillment.',
  },
  {
    id: 21,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is the output?\n\n```js\nasync function foo() {\n  return 1;\n}\nasync function bar() {\n  const val = await foo();\n  return val + 1;\n}\nbar().then(console.log);\n```',
    options: ['1', '2', 'Promise { 2 }', 'undefined'],
    correctOptions: [1],
    explanation:
      '`foo()` resolves to 1, `await` unwraps it to 1, then `bar` returns 2. `.then(console.log)` logs 2.',
  },
  {
    id: 22,
    section: 'Async JS & Promises',
    type: 'msq',
    difficulty: 'hard',
    question:
      'Which of the following are valid ways to **handle errors** in async code? (Select all that apply)',
    options: [
      'try/catch around an `await` expression',
      '.catch() on a Promise chain',
      'The second argument (onRejected) of .then()',
      'Wrapping a setTimeout callback in try/catch to catch its async errors',
      'An unhandledRejection event listener on `process` (Node.js)',
    ],
    correctOptions: [0, 1, 2, 4],
    explanation:
      'try/catch around await, .catch(), and .then(null, onRejected) all work. `process.on("unhandledRejection")` is a last-resort global handler. A try/catch around `setTimeout` does NOT catch errors thrown inside the callback — those run in a future tick.',
  },
  {
    id: 23,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What does the following output?\n\n```js\nconst p = new Promise((resolve) => {\n  resolve(1);\n  resolve(2);\n});\np.then(console.log);\n```',
    options: ['1 then 2', '2', '1', 'Throws an error'],
    correctOptions: [2],
    explanation:
      'A Promise can only be resolved once. The first `resolve(1)` settles it; subsequent calls to `resolve` are silently ignored.',
  },
  {
    id: 24,
    section: 'Async JS & Promises',
    type: 'msq',
    difficulty: 'hard',
    question:
      'What will be logged and in what order?\n\n```js\nasync function main() {\n  console.log("1");\n  await Promise.resolve();\n  console.log("2");\n}\nconsole.log("3");\nmain();\nconsole.log("4");\n```\n\n(Select all logs in the correct order)',
    options: ['"3"', '"1"', '"4"', '"2"'],
    correctOptions: [0, 1, 2, 3],
    explanation:
      'Order: "3" (sync before main()), "1" (sync inside main() before await), "4" (sync after main() call — main is suspended at await), "2" (microtask resumes after sync stack clears). All four are logged.',
  },
  {
    id: 25,
    section: 'Async JS & Promises',
    type: 'mcq',
    difficulty: 'hard',
    question:
      'What is a **memory leak risk** when using Promises?',
    options: [
      'Creating too many resolved promises',
      'Not attaching a .catch() handler — unhandled rejections can accumulate in memory',
      'Using async/await instead of raw Promises',
      'Chaining more than 3 .then() calls',
    ],
    correctOptions: [1],
    explanation:
      'Unhandled rejected promises and promise chains that are never garbage-collected (e.g., stored in long-lived arrays) can cause memory leaks. Always attach .catch() or handle errors with try/catch.',
  },
];

module.exports = questions;
