import { build } from "esbuild-wasm";
import { fileURLToPath, pathToFileURL } from "node:url";

// Keep the published app.js URL and import.meta.url stable. A failed request
// for any one of the reader's modules used to prevent startup in Safari.
export async function bundleReader() {
  const result = await build({
    entryPoints: [fileURLToPath(new URL("../app.js", import.meta.url))],
    format: "esm", bundle: true, write: false, minify: true, target: "safari15",
    external: ["./analytics.js*"], metafile: true,
  });
  const imports = Object.values(result.metafile.outputs)[0].imports;
  if (imports.length !== 1 || imports[0].kind !== "dynamic-import" || !imports[0].path.startsWith("./analytics.js?v=")) {
    throw new Error("The reader must start without other modules and load analytics separately");
  }
  return result.outputFiles[0].text;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(await bundleReader());
}
