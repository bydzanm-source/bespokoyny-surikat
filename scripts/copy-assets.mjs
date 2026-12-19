import { cp, writeFile } from "node:fs/promises";
import path from "node:path";

export async function copyGameAssets(outputDirectory) {
  await cp("assets", path.join(outputDirectory, "assets"), {
    recursive: true,
    filter: (source) => !/\.(?:js|map|css)$/.test(source),
  });
  await cp(
    "manifest.webmanifest",
    path.join(outputDirectory, "manifest.webmanifest"),
  );
  await cp(
    "Запустить.command",
    path.join(outputDirectory, "Запустить.command"),
  );
  await writeFile(path.join(outputDirectory, ".nojekyll"), "");
}
