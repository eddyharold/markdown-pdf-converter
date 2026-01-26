// Polyfill browser globals for libraries that expect browser environment
// This must be imported before any other modules in web workers

const g = globalThis as Record<string, unknown>;

// Basic window polyfill
g.window = globalThis;
