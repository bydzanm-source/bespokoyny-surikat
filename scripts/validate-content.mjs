// Валидация контента (§14)
// Проверка повторяющихся идентификаторов, несуществующих ссылок, отсутствующих ресурсов

import fs from 'fs';
import path from 'path';

const CONTENT_DIR = path.resolve('src/content');
const ASSETS_DIR = path.resolve('assets');
const errors = [];
const warnings = [];

function checkFileExists(relativePath) {
  const fullPath = path.resolve(ASSETS_DIR, relativePath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Отсутствует ресурс: ${relativePath}`);
  }
}

// Проверка каталогов контента
const contentDirs = fs.readdirSync(CONTENT_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

for (const dir of contentDirs) {
  const catalogPath = path.resolve(CONTENT_DIR, dir, 'catalog.ts');
  if (fs.existsSync(catalogPath)) {
    const content = fs.readFileSync(catalogPath, 'utf-8');
    // Проверка дубликатов id (упрощённо через регулярные выражения)
    const idMatches = content.match(/id:\s*['"]([^'"]+)['"]/g) || [];
    const ids = idMatches.map((m) => m.match(/['"]([^'"]+)['"]/)[1]);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (duplicates.length > 0) {
      errors.push(`Дубликаты ID в ${dir}: ${duplicates.join(', ')}`);
    }
  }
}

// Проверка ссылок на ресурсы в каталогах
const assetRefs = [];
for (const dir of contentDirs) {
  const dirPath = path.resolve(CONTENT_DIR, dir);
  for (const file of fs.readdirSync(dirPath)) {
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      const content = fs.readFileSync(path.resolve(dirPath, file), 'utf-8');
      const refs = content.match(/['"]([^'"]*\.(?:webp|png|jpg|svg|wav))['"]/g) || [];
      assetRefs.push(...refs.map((r) => r.replace(/['"]/g, '')));
    }
  }
}

for (const ref of assetRefs) {
  checkFileExists(ref);
}

if (errors.length > 0) {
  console.error('❌ Ошибки валидации контента:');
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
} else {
  console.log('✅ Валидация контента пройдена');
  if (warnings.length > 0) {
    console.log('⚠️ Предупреждения:');
    warnings.forEach((w) => console.log(`  - ${w}`));
  }
}
