/**
 * @fileoverview Global type declarations
 *
 * Provides TypeScript type definitions for global variables and environments.
 * Ensures proper typing for process.env in client-side contexts.
 *
 * @module types/global
 */

/**
 * Global type declarations for Node.js process object.
 * Ensures process.env is properly typed in all environments.
 */
declare global {
  var process: {
    env: {
      [key: string]: string | undefined;
    };
  };
}

// Required for TypeScript to treat this as a module
export {};
