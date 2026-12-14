import { access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Node's built-in TypeScript stripping does not apply TypeScript's .js -> .ts
// source substitution. This test-only loader mirrors that substitution so the
// production ESM specifiers can stay explicit and Vercel-bundleable.
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith(".") && specifier.endsWith(".js") && context.parentURL?.startsWith("file:")) {
    const sourceUrl = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
    try {
      await access(fileURLToPath(sourceUrl));
      return nextResolve(sourceUrl.href, context);
    } catch {
      // No matching TypeScript source; resolve the original specifier.
    }
  }
  return nextResolve(specifier, context);
}
