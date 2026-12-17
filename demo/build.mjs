// Builds demo/hait-demo.html: one self-contained file (CSS, script, icons,
// pictures and Alex's compiled prompts inlined), so it opens offline.
//
//   cd demo && npm install && npm run build

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = (f) => path.join(here, "src", f);
const out = path.join(here, "hait-demo.html");
const tmp = path.join(here, ".build");
fs.mkdirSync(tmp, { recursive: true });

// 1. Tailwind, with the client's theme, scanning only the demo sources.
execFileSync(
  path.join(here, "node_modules", ".bin", "tailwindcss"),
  ["-c", "tailwind.config.cjs", "-i", "src/tw.css", "-o", ".build/tw.css", "--minify"],
  { cwd: here, stdio: "inherit" },
);
const tailwind = fs.readFileSync(path.join(tmp, "tw.css"), "utf8");

// 2. Lucide icons: every quoted name in app.js that is an icon file.
const app = fs.readFileSync(src("app.js"), "utf8");
const iconDir = path.join(here, "node_modules", "lucide-static", "icons");
const icons = {};
for (const [, name] of app.matchAll(/"([a-z0-9]+(?:-[a-z0-9]+)*)"/g)) {
  const file = path.join(iconDir, `${name}.svg`);
  if (icons[name] || !fs.existsSync(file)) continue;
  const svg = fs.readFileSync(file, "utf8");
  icons[name] = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

// 3. Candidate pictures (downscaled copies of client/public/info-images).
const images = {};
for (const f of fs.readdirSync(src("info-images")).sort()) {
  if (!f.endsWith(".webp")) continue;
  const b64 = fs.readFileSync(path.join(src("info-images"), f)).toString("base64");
  images[f.replace(".webp", "")] = `data:image/webp;base64,${b64}`;
}

// 4. Alex's system prompts: one per condition (every route shares it).
const compiled = JSON.parse(
  fs.readFileSync(path.join(here, "..", "server", "src", "prompts", "route-prompts.json"), "utf8"),
).prompts;
const prompts = {};
for (const entry of Object.values(compiled)) {
  prompts[entry.condition] ??= { hash: entry.hash, prompt: entry.prompt };
}

// 5. Assemble.
const data = JSON.stringify({ icons, images, prompts }).replace(/</g, "\\u003c");
if (/<\/script/i.test(app)) throw new Error("app.js must not contain a closing script tag");
const html = fs
  .readFileSync(src("index.html"), "utf8")
  .replace("/*__TAILWIND__*/", () => tailwind)
  .replace("/*__CHROME__*/", () => fs.readFileSync(src("chrome.css"), "utf8"))
  .replace("/*__DATA__*/", () => data)
  .replace("/*__APP__*/", () => app);
fs.writeFileSync(out, html);

const kb = (n) => `${Math.round(n / 1024)} KB`;
console.log(
  `wrote ${path.relative(process.cwd(), out)} (${kb(html.length)}): ` +
    `${Object.keys(icons).length} icons, ${Object.keys(images).length} pictures, ` +
    `${Object.keys(prompts).length} prompts, css ${kb(tailwind.length)}`,
);
