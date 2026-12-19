import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import ts from "typescript";

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(path.join(directory, entry.name))
      : [path.join(directory, entry.name)],
  );
}
let checked = 0;
for (const file of files("src").filter((name) => /\.tsx?$/.test(name))) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  function visit(node) {
    if (
      ts.isStringLiteral(node) &&
      /\.(?:png|webp|jpg|svg|wav|mp3|ogg|woff2)$/.test(node.text)
    ) {
      const parent = node.parent;
      const download =
        ts.isBinaryExpression(parent) &&
        ts.isPropertyAccessExpression(parent.left) &&
        parent.left.name.text === "download";
      const suffix =
        ts.isBinaryExpression(parent) &&
        parent.operatorToken.kind === ts.SyntaxKind.PlusToken;
      if (!download && !suffix && !/^(?:data:|https?:)/.test(node.text)) {
        const relative = node.text.replace(/^\.?\/?assets\//, "");
        assert(
          existsSync(path.join("assets", relative)),
          `${file} refers to missing asset ${node.text}`,
        );
        checked += 1;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
console.log(`Validated ${checked} static asset references`);
