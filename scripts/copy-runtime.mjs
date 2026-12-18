import { cp, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Preserve the runtime's relative module, stylesheet and asset URLs.
export async function copyRuntime(outputDirectory) {
  for (const entry of await readdir('.')) {
    if (/\.(js|css)$/.test(entry) || ['classic.html', 'manifest.webmanifest', 'Запустить.command'].includes(entry)) {
      await cp(entry, path.join(outputDirectory, entry));
    }
  }
  await cp('assets', path.join(outputDirectory, 'assets'), { recursive: true });
  await writeFile(path.join(outputDirectory, '.nojekyll'), '');
}
