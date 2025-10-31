// src/utils/debounce.js
/**
 * Creates a debounced version of a function that delays its execution
 * until after `delay` milliseconds have elapsed since the last call.
 *
 * Example:
 *   const debouncedFn = debounce(fn, 300);
 *   debouncedFn("hello");
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
