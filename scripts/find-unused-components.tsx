#!/usr/bin/env tsx

import fg from 'fast-glob';
import path from 'node:path';
import fs from 'node:fs/promises';

/**
 * Lists all TSX files in app/ui and app/components
 * and checks if they are referenced via imports/exports elsewhere.
 * Heuristic: may flag false positives when components are loaded only dynamically
 * or via non-standard barrels. Review before deletion.
 */

async function readText(file: string) {
  try {
    return await fs.readFile(file, 'utf8');
  } catch {
    return null;
  }
}

async function main() {
  // Components we want to check (exclude route files)
  const componentFiles = await fg(
    [
      'app/ui/**/*.tsx',
      'app/components/**/*.tsx',
      '!app/**/page.tsx',
      '!app/**/layout.tsx',
      '!app/**/error.tsx',
      '!app/**/loading.tsx',
      '!app/**/not-found.tsx'
    ],
    { dot: false }
  );

  // All candidate source files for referencing
  const allSourceFiles = await fg(['**/*.{ts,tsx,js,jsx}'], {
    ignore: ['node_modules/**', '.next/**', '.swc/**']
  });

  const fileTextCache = new Map<string, string>();
  for (const f of allSourceFiles) {
    const txt = await readText(f);
    if (txt != null) fileTextCache.set(f, txt);
  }

  const unused: string[] = [];
  const used: string[] = [];

  for (const file of componentFiles) {
    const base = path.basename(file);
    if (base === 'index.ts' || base === 'index.tsx') {
      used.push(file);
      continue;
    }

    const pathNoExt = file.replace(/\.tsx?$/, '');
    const fileStem = path.basename(pathNoExt);

    const importNeedles = new Set<string>([
      pathNoExt,
      `./${fileStem}`,
      fileStem
    ]);

    let isUsed = false;
    outer: for (const [srcPath, srcCode] of fileTextCache) {
      if (srcPath === file) continue;
      if (!/import\s|export\s/.test(srcCode)) continue;

      for (const needle of importNeedles) {
        const re = new RegExp(
          String.raw`(import|export)\s+[^;]*from\s+['"][^'"]*${needle}[^'"]*['"]`,
          'm'
        );
        if (re.test(srcCode)) {
          isUsed = true;
          break outer;
        }
      }
    }

    (isUsed ? used : unused).push(file);
  }

  if (unused.length) {
    console.log('\nLikely unused component files:');
    for (const f of unused.sort()) console.log(`  - ${f}`);
  } else {
    console.log('\nNo likely unused component files detected by heuristic.');
  }

  console.log('\nSummary:');
  console.log(`  Checked: ${componentFiles.length}`);
  console.log(`  Used:    ${used.length}`);
  console.log(`  Unused:  ${unused.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
