/**
 * A safe version of JSON.stringify that handles circular references
 * by replacing them with [Circular]
 */
export function safeStringify(obj: any, replacer: any = null, indent: number | string = 2): string {
  const cache = new Set();
  return JSON.stringify(
    obj,
    (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (cache.has(value)) {
          return '[Circular]';
        }
        cache.add(value);
      }
      if (replacer && typeof replacer === 'function') {
        return replacer(key, value);
      }
      return value;
    },
    indent
  );
}
