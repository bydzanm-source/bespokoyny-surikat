import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const output = path.resolve('dist');
for (const name of ['index.html', 'classic.html']) {
  const html = readFileSync(path.join(output, name), 'utf8');
  assert(!html.includes('/src/main.tsx'), `${name} points to unbuilt TypeScript`);
  for (const [, reference] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^(https?:|data:)/.test(reference)) continue;
    assert(reference.startsWith('./'), `${name} uses a non-relative URL: ${reference}`);
    const asset = reference.split('?')[0];
    assert(existsSync(path.join(output, asset)), `${name} is missing ${asset}`);
  }
}
assert(existsSync(path.join(output, 'game.js')), 'Game rules are missing');
assert(existsSync(path.join(output, 'scene.js')), 'Cave renderer is missing');
console.log('Release entry points and runtime assets verified');
