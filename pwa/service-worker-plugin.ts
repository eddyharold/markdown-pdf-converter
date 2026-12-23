import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const TEMPLATE = path.resolve(import.meta.dirname, "service-worker.js");
const UNUSED_BUILD_FILES = /\.(ttf|woff|map)$/;
const UNUSED_PUBLIC_FILES = /^(og-image\..*|robots\.txt|sitemap\.xml)$/;

export function serviceWorker(): Plugin {
  let publicDir = "";

  return {
    name: "service-worker",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const template = readFileSync(TEMPLATE, "utf8");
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
          .replace(/^\/\* global .*\n/, "")
          .replaceAll("__VERSION__", JSON.stringify(version))
          .replace("__FILES__", JSON.stringify(files)),
      });
    },
  };
}
