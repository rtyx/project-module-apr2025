/**
 * TypeScript utility types and helper functions
 * Provides type-safe patterns and utilities for common operations
 */

import type { NodeJS } from 'node';

// Utility types for better type inference and safety

/**
 * Make specific properties required in a type
 */
export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Make specific properties optional in a type
 */
export type PartialFields<T, K extends keyof T> = Omit<T, K> &
  Partial<Pick<T, K>>;

/**
 * Deeply make all properties optional
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Extract non-null/non-undefined values from a type
 */
export type NonNullable<T> = T extends null | undefined ? never : T;

/**
 * Type-safe keys of an object
 */
export type KeysOfType<T, U> = {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T];

/**
 * Create a union type from array values
 */
export type ArrayElement<T extends ReadonlyArray<unknown>> =
  T extends ReadonlyArray<infer E> ? E : never;

/**
 * Type guard to check if value is defined (not null or undefined)
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Type guard to check if value is a string
 */
export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

/**
 * Type guard to check if value is a number
 */
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value);
}

/**
 * Type guard to check if value is an object (not null, not array)
 */
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Type guard to check if value is an array
 */
export function isArray<T>(value: unknown): value is T[] {
  return Array.isArray(value);
}

/**
 * Type guard to check if object has a specific property
 */
export function hasProperty<K extends PropertyKey>(
  obj: unknown,
  prop: K
): obj is Record<K, unknown> {
  return isObject(obj) && prop in obj;
}

/**
 * Safe property access with type inference
 */
export function safeGet<T, K extends keyof T>(
  obj: T | null | undefined,
  key: K
): T[K] | undefined {
  return obj?.[key];
}

/**
 * Safe array access with type inference
 */
export function safeArrayGet<T>(
  array: T[] | null | undefined,
  index: number
): T | undefined {
  return array?.[index];
}

/**
 * Type-safe Object.keys
 */
export function typedKeys<T extends Record<string, unknown>>(
  obj: T
): Array<keyof T> {
  return Object.keys(obj) as Array<keyof T>;
}

/**
 * Type-safe Object.entries
 */
export function typedEntries<T extends Record<string, unknown>>(
  obj: T
): Array<[keyof T, T[keyof T]]> {
  return Object.entries(obj) as Array<[keyof T, T[keyof T]]>;
}

/**
 * Filter out null/undefined values from an array with type narrowing
 */
export function filterDefined<T>(array: Array<T | null | undefined>): T[] {
  return array.filter(isDefined);
}

/**
 * Async type guard for Promise results
 */
export async function isPromiseResolved<T>(
  promise: Promise<T>
): Promise<{ success: true; value: T } | { success: false; error: Error }> {
  try {
    const value = await promise;
    return { success: true, value };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Unknown error'),
    };
  }
}

/**
 * Create a type-safe enum from an array
 */
export function createEnum<T extends string>(
  values: readonly T[]
): Record<T, T> {
  return values.reduce(
    (acc, value) => {
      acc[value] = value;
      return acc;
    },
    {} as Record<T, T>
  );
}

/**
 * Type-safe comparison function
 */
export function isEqual<T>(a: T, b: T): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;

  if (typeof a === 'object') {
    const keysA = Object.keys(a as object);
    const keysB = Object.keys(b as object);

    if (keysA.length !== keysB.length) return false;

    return keysA.every(key =>
      isEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key]
      )
    );
  }

  return false;
}

/**
 * Create a branded type for domain-specific IDs
 */
export type Brand<T, B> = T & { __brand: B };

/**
 * Helper to create branded values
 */
export function brand<T, B>(value: T): Brand<T, B> {
  return value as Brand<T, B>;
}

/**
 * Helper to unbrand values
 */
export function unbrand<T, B>(value: Brand<T, B>): T {
  return value as T;
}

// Common branded types for the application
export type ArtworkId = Brand<number, 'ArtworkId'>;
export type PersonId = Brand<number, 'PersonId'>;
export type ImageUrl = Brand<string, 'ImageUrl'>;

/**
 * Type-safe factory functions for branded types
 */
export const createArtworkId = (id: number): ArtworkId =>
  brand<number, 'ArtworkId'>(id);
export const createPersonId = (id: number): PersonId =>
  brand<number, 'PersonId'>(id);
export const createImageUrl = (url: string): ImageUrl =>
  brand<string, 'ImageUrl'>(url);

/**
 * Conditional type for async function return types
 */
export type AsyncReturnType<T extends (...args: any[]) => Promise<any>> =
  T extends (...args: any[]) => Promise<infer R> ? R : never;

/**
 * Type for function parameters
 */
export type Parameters<T extends (...args: any[]) => any> = T extends (
  ...args: infer P
) => any
  ? P
  : never;

/**
 * Type-safe memoization function
 */
export function memoize<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
  getKey?: (...args: Args) => string
): (...args: Args) => Return {
  const cache = new Map<string, Return>();

  return (...args: Args): Return => {
    const key = getKey ? getKey(...args) : JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key)!;
    }

    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

/**
 * Type-safe debounce function
 */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay: number
): (...args: Args) => void {
  let timeoutId: NodeJS.Timeout;

  return (...args: Args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Type assertion with runtime check
 */
export function assertType<T>(
  value: unknown,
  guard: (value: unknown) => value is T,
  message?: string
): asserts value is T {
  if (!guard(value)) {
    throw new TypeError(message || 'Type assertion failed');
  }
}
