/**
 * @fileoverview ESLint configuration for the museum application.
 *
 * This configuration provides comprehensive linting for a Next.js application with
 * TypeScript, React, and MongoDB integration. It includes rules for code quality,
 * formatting, accessibility, and Next.js best practices.
 *
 * Key features:
 * - Next.js specific rules and optimizations
 * - TypeScript strict type checking
 * - React and React Hooks best practices
 * - Prettier integration for consistent formatting
 * - MongoDB shell script support
 * - Jest test environment configuration
 * - Modern ESM and Node.js globals
 *
 * @example
 * ```bash
 * # Run ESLint on all files
 * npm run lint
 *
 * # Fix auto-fixable issues
 * npm run lint:fix
 *
 * # Check specific file
 * npx eslint app/components/MyComponent.tsx
 * ```
 */
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import prettierPlugin from 'eslint-plugin-prettier';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import reactRefreshPlugin from 'eslint-plugin-react-refresh';
import globals from 'globals';

/** ESLint configuration array for flat config format */
export default [
  // Base JavaScript recommended rules
  js.configs.recommended,

  // Global ignores for build outputs and dependencies
  {
    ignores: [
      '.next/**/*', // Next.js build output
      'coverage/**/*', // Jest coverage reports
      'node_modules/**/*', // Dependencies
      'dist/**/*', // Distribution builds
      'build/**/*', // Build artifacts
      'next-env.d.ts', // Next.js TypeScript declarations
    ],
  },
  // Main configuration for all JavaScript/TypeScript files
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'react-refresh': reactRefreshPlugin,
      prettier: prettierPlugin,
      '@typescript-eslint': tseslint,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node, // Node.js globals
        ...globals.browser, // Browser globals
        // MongoDB shell globals for ingest scripts
        db: 'readonly',
        print: 'readonly',
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true, // Enable JSX parsing
        },
      },
    },
    rules: {
      // Next.js specific rules for performance and best practices
      '@next/next/no-html-link-for-pages': 'error',
      '@next/next/no-img-element': 'error',
      '@next/next/no-sync-scripts': 'error',
      '@next/next/no-unwanted-polyfillio': 'error',

      // React rules (Next.js 13+ app directory compatible)
      'react/jsx-uses-react': 'off', // Not needed with new JSX transform
      'react/react-in-jsx-scope': 'off', // Not needed with new JSX transform
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      // Prettier integration for consistent formatting
      'prettier/prettier': 'error',

      // General code quality rules
      'no-unused-vars': 'warn',
      'no-console': 'warn', // Warn but allow for debugging
    },
  },
  // TypeScript-specific configuration
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true,
        },
        project: './tsconfig.json', // Enable type-aware linting
      },
    },
    rules: {
      ...tseslint.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': 'warn', // More lenient than error
      '@typescript-eslint/no-explicit-any': 'warn', // Allow any but warn
    },
  },
  // Plain JavaScript files configuration
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
  },
  // Evaluation scripts (Node.js environment)
  {
    files: ['evaluation/**/*.mjs', 'evaluation/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.node, // Node.js environment
        console: 'readonly',
        process: 'readonly',
        fetch: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
      },
    },
  },
  // Server-side API and library files
  {
    files: ['app/api/**/*.ts', 'app/api/**/*.tsx', 'app/lib/**/*.ts', 'app/lib/**/*.tsx'],
    languageOptions: {
      globals: {
        // Server-side Node.js globals
        console: 'readonly',
        Buffer: 'readonly',
        fetch: 'readonly', // Node.js 18+ built-in fetch
        setInterval: 'readonly',
        clearInterval: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
      },
    },
  },
  // Configuration and setup files
  {
    files: ['**/*.config.js', '**/*.config.mjs', '**/*.setup.js'],
    languageOptions: {
      globals: {
        ...globals.node, // Node.js environment
        ...globals.jest, // Jest testing globals
      },
    },
  },
  // MongoDB shell scripts
  {
    files: ['mongodb/**/*.js'],
    languageOptions: {
      globals: {
        db: 'readonly', // MongoDB shell db object
        print: 'readonly', // MongoDB shell print function
      },
    },
  },
  // Test files configuration
  {
    files: [
      '**/*.test.ts',
      '**/*.test.tsx',
      '**/*.spec.ts',
      '**/*.spec.tsx',
      'test/**/*',
      '**/mock-helpers.ts',
    ],
    languageOptions: {
      globals: {
        ...globals.node, // Node.js test environment
        ...globals.jest, // Jest testing framework
        ...globals.browser, // Browser APIs for component tests
      },
    },
  },
  // Prettier configuration (must be last to override conflicting rules)
  prettierConfig,
];
