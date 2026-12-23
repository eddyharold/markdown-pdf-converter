import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const TEMPLATE = path.resolve(import.meta.dirname, "service-worker.js");
/** Older font formats that current browsers never ask for, since each has a woff2 twin. */
const UNUSED_BUILD_FILES = /\.(ttf|woff|map)$/;
/** Only read by search engines and social networks. */
const UNUSED_PUBLIC_FILES = /^(og-image\..*|robots\.txt|sitemap\.xml)$/;

/** Writes `sw.js`, listing the files to keep for offline use. */
export function serviceWorker(): Plugin {
  let publicDir = "";

  return {
    name: "service-worker",
    apply: "build",
    // After Vite has added `index.html` to the bundle
    enforce: "post",
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const template = readFileSync(TEMPLATE, "utf8");
      // Any change to a listed file, or to the worker, makes a new version
      const hash = createHash("sha256").update(template);
      const files: string[] = [];

      for (const [name, output] of Object.entries(bundle)) {
        if (UNUSED_BUILD_FILES.test(name)) continue;
        files.push(`/${name}`);
        hash.update(name).update(output.type === "chunk" ? output.code : output.source);
      }
      for (const name of readdirSync(publicDir)) {
        if (UNUSED_PUBLIC_FILES.test(name)) continue;
        files.push(`/${name}`);
        hash.update(name).update(readFileSync(path.join(publicDir, name)));
      }

      const version = hash.digest("hex").slice(0, 12);
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: template
          // The first line only informs the linter
          .replace(/^\/\* global .*\n/, "")
          .replaceAll("__VERSION__", JSON.stringify(version))
          .replace("__FILES__", JSON.stringify(files)),
      });
    },
  };
}
