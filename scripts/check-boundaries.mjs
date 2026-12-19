import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const sourceDirectory = path.resolve("src");
const filesIn = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesIn(path.join(directory, entry.name))
      : [path.join(directory, entry.name)],
  );
const files = filesIn(sourceDirectory).filter((file) => /\.tsx?$/.test(file));
const graph = new Map(files.map((file) => [file, new Set()]));
for (const file of files) {
  const text = readFileSync(file, "utf8");
  assert(
    !/@ts-(?:nocheck|ignore)\b/.test(text),
    `${file} suppresses type checking`,
  );
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  function visit(node) {
    assert(
      node.kind !== ts.SyntaxKind.AnyKeyword,
      `${file} declares an unbounded any type`,
    );
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      assert(
        node.tagName.getText(source) !== "iframe",
        `${file} embeds an application`,
      );
    }
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const specifier = node.moduleSpecifier;
      if (specifier && ts.isStringLiteral(specifier)) {
        const name = specifier.text;
        assert(
          !name.includes("fixtures") && !name.includes("classic.html"),
          `${file} imports a reference fixture`,
        );
        assert(
          !/\.js(?:\?|$)/.test(name),
          `${file} imports an untyped application module`,
        );
        if (file.includes(`${path.sep}content${path.sep}`)) {
          assert(
            name !== "react" && !name.includes("react-dom"),
            `${file} couples content to React`,
          );
        }
        const typeOnly =
          ts.isImportDeclaration(node) &&
          (node.importClause?.isTypeOnly ||
            (node.importClause?.namedBindings &&
              ts.isNamedImports(node.importClause.namedBindings) &&
              node.importClause.namedBindings.elements.every(
                (entry) => entry.isTypeOnly,
              )));
        if (!typeOnly && name.startsWith(".")) {
          const base = path.resolve(path.dirname(file), name);
          const target = [
            base,
            `${base}.ts`,
            `${base}.tsx`,
            path.join(base, "index.ts"),
          ].find((candidate) => graph.has(candidate));
          if (target) graph.get(file).add(target);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const complete = new Set();
const active = new Set();
function visit(file, stack = []) {
  assert(
    !active.has(file),
    `Runtime import cycle: ${[...stack, file].map((name) => path.relative(sourceDirectory, name)).join(" → ")}`,
  );
  if (complete.has(file)) return;
  active.add(file);
  for (const dependency of graph.get(file)) visit(dependency, [...stack, file]);
  active.delete(file);
  complete.add(file);
}
for (const file of files) visit(file);
console.log(
  `Checked ${files.length} typed source modules, no embedded runtime or import cycles`,
);
