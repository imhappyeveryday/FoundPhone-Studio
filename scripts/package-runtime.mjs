import { copyFile, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

for (const name of ["LICENSE", "THIRD_PARTY_LICENSES.txt", "BRAND_NOTICE.txt"])
  await copyFile(name, "dist/" + name);
console.log("Runtime license notices included.");

await copyFile("src/vendor/mymy/NOTICE.txt", "dist/MYMY_NOTICE.txt");

let html = await readFile("dist/index.html", "utf8");
const workRaw = await readFile("public/work.json", "utf8");
const workJson = JSON.stringify(JSON.parse(workRaw))
  .replace(/<\/script/gi, "<\\/script")
  .replace(/<\/style/gi, "<\\/style");

for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
  const tag = match[0];
  if (!/\brel=["']stylesheet["']/i.test(tag)) continue;
  const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
  if (!hrefMatch) continue;
  const relPath = hrefMatch[1].replace(/^\.\//, "").replace(/^\//, "");
  const css = (await readFile(path.join("dist", relPath), "utf8")).replace(/<\/style/gi, "<\\/style");
  html = html.replace(tag, () => `<style>${css}</style>`);
}

const workScript = `<script>window.__WORK_DATA__ = ${workJson};</script>`;
let injected = false;
for (const match of html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi)) {
  const tag = match[0];
  if (!/\btype=["']module["']/i.test(tag)) continue;
  const relPath = match[1].replace(/^\.\//, "").replace(/^\//, "");
  const js = (await readFile(path.join("dist", relPath), "utf8"))
    .replace(/<\/script/gi, "<\\/script")
    .replace(/<\/style/gi, "<\\/style");
  const prefix = injected ? "" : `${workScript}\n`;
  injected = true;
  html = html.replace(tag, () => `${prefix}<script type="module">${js}</script>`);
}

await writeFile("dist/index.html", html, "utf8");
await rm("dist/assets", { recursive: true, force: true });
console.log("Single-file dist/index.html packaged.");
