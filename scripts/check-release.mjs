import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const output = path.resolve("dist");
const html = readFileSync(path.join(output, "index.html"), "utf8");
assert(!html.includes("/src/"), "Release points to unbuilt source");
assert(
  !html.includes("<iframe"),
  "Release must render the React application directly",
);
assert(
  !existsSync(path.join(output, "classic.html")),
  "Embedded application was copied into release",
);
assert(
  !existsSync(path.join(output, "app.js")),
  "Uncompiled application was copied into release",
);
for (const [, reference] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (/^(https?:|data:)/.test(reference)) continue;
  assert(reference.startsWith("./"), `Non-relative release URL: ${reference}`);
  assert(
    existsSync(path.join(output, reference.split("?")[0])),
    `Missing release resource: ${reference}`,
  );
}
const scripts = readdirSync(path.join(output, "assets")).filter((name) =>
  name.endsWith(".js"),
);
assert(scripts.length > 0, "Compiled application is missing");
for (const file of scripts) {
  const source = readFileSync(path.join(output, "assets", file), "utf8");
  assert(
    !source.includes("classic.html"),
    "Compiled application still references an embedded game",
  );
  assert(
    !source.includes("/Users/mac/"),
    "Compiled application contains a local source path",
  );
}
console.log("Native React release and all entry-point resources verified");
