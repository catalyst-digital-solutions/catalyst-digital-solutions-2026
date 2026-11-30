import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

function isFile(url) {
  try {
    return statSync(fileURLToPath(url)).isFile();
  } catch {
    return false;
  }
}

function withExtension(url) {
  if (isFile(url)) return url.href;
  for (const suffix of [".ts", ".tsx", ".js", ".mjs"]) {
    const candidate = new URL(url.href + suffix);
    if (existsSync(fileURLToPath(candidate)) && isFile(candidate)) return candidate.href;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = withExtension(new URL(`../src/${specifier.slice(2)}`, import.meta.url));
      if (target) return nextResolve(target, context);
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.[a-z0-9]+$/i.test(specifier) && context.parentURL) {
      const target = withExtension(new URL(specifier, context.parentURL));
      if (target) return nextResolve(target, context);
    }
    return nextResolve(specifier, context);
  },
});
