import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "out");

if (!fs.existsSync(outDir)) {
  process.exit(0);
}

// Ensure GitHub Pages serves _next/ and dotfile RSC assets cleanly
fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");

// Mirror Next 16 nested RSC __PAGE__.txt files to dot-joined names so static hosts resolve prefetches with 200 OK
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) {
      const pageTxt = path.join(full, "__PAGE__.txt");
      if (fs.existsSync(pageTxt)) {
        const sibling = path.join(dir, `${entry.name}.__PAGE__.txt`);
        if (!fs.existsSync(sibling)) {
          fs.copyFileSync(pageTxt, sibling);
        }
      }
    } else {
      walk(full);
    }
  }
}

walk(outDir);
