// Builds the CV PDFs with the Tectonic engine set up by `npm run setup`.
//
//   npm run build                         both languages -> out/ (+ PNG previews in out/preview/)
//   npm run build -- --lang en            one language
//   npm run build -- --skills acme        tailored: uses content/<lang>/skills/acme.tex -> out/tailored/acme/
//   npm run publish                       build, then copy into docs/ (GitHub Pages) and refresh index.html
//   node scripts/build.mjs --entry cv-en  compile one entry file as is (used by the VS Code recipe)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { tectonicBinary } from "./setup.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(path.join(root, "cv.config.json"), "utf8"));

const { values: args } = parseArgs({
  options: {
    lang: { type: "string" },
    skills: { type: "string" },
    entry: { type: "string" },
    publish: { type: "boolean", default: false },
  },
});

function findTectonic() {
  const local = tectonicBinary();
  if (existsSync(local)) {
    return local;
  }
  try {
    execFileSync("tectonic", ["--version"], { stdio: "ignore" });
    return "tectonic";
  } catch {
    console.error("Tectonic not found. Run `npm run setup` first.");
    process.exit(1);
  }
}

const tectonic = findTectonic();

function compile(entryFile, outDir) {
  mkdirSync(outDir, { recursive: true });
  execFileSync(tectonic, ["--chatter", "minimal", "--outdir", outDir, "--keep-logs", "--synctex", entryFile], { cwd: root, stdio: "inherit" });
  return path.join(outDir, `${path.basename(entryFile, ".tex")}.pdf`);
}

async function renderPreview(pdfFile, outDir, prefix) {
  const { pdfToPng } = await import("pdf-to-png-converter");
  mkdirSync(outDir, { recursive: true });
  const pages = await pdfToPng(pdfFile, { viewportScale: 2 });
  return pages.map((page, index) => {
    const target = path.join(outDir, `${prefix}-page-${index + 1}.png`);
    writeFileSync(target, page.content);
    return target;
  });
}

if (args.entry !== undefined) {
  const entry = args.entry.endsWith(".tex") ? args.entry : `${args.entry}.tex`;
  compile(path.relative(root, path.resolve(root, entry)), path.join(root, "out"));
  process.exit(0);
}

const langs = args.lang === undefined ? Object.keys(config) : [args.lang];
const built = {};

for (const lang of langs) {
  const settings = config[lang];
  if (settings === undefined) {
    console.error(`Unknown language "${lang}". Known: ${Object.keys(config).join(", ")}`);
    process.exit(1);
  }

  let entry = settings.entry;
  let outDir = path.join(root, "out");
  if (args.skills !== undefined) {
    const skillsFile = `content/${lang}/skills/${args.skills}.tex`;
    if (!existsSync(path.join(root, skillsFile))) {
      console.error(`Missing ${skillsFile}. Copy content/${lang}/skills/default.tex and edit it.`);
      process.exit(1);
    }
    entry = `cv-${lang}--${args.skills}.tex`;
    writeFileSync(path.join(root, entry), `\\def\\skillsfile{${skillsFile}}\n\\input{${settings.entry}}\n`);
    outDir = path.join(root, "out", "tailored", args.skills);
  }

  console.log(`\n== ${lang.toUpperCase()}: ${entry}`);
  try {
    const pdf = compile(entry, outDir);
    const named = path.join(outDir, settings.file);
    copyFileSync(pdf, named);
    built[lang] = named;
    const previews = await renderPreview(named, path.join(outDir, "preview"), lang);
    console.log(`   ${path.relative(root, named)} (${previews.length} page${previews.length === 1 ? "" : "s"})`);
  } finally {
    if (args.skills !== undefined) {
      rmSync(path.join(root, entry), { force: true });
    }
  }
}

if (args.publish) {
  if (args.skills !== undefined) {
    console.error("Tailored CVs are not published to GitHub Pages.");
    process.exit(1);
  }
  const docs = path.join(root, "docs");
  for (const [lang, pdf] of Object.entries(built)) {
    for (const name of [config[lang].url, ...config[lang].aliases]) {
      copyFileSync(pdf, path.join(docs, name));
    }
  }
  const html = readFileSync(path.join(docs, "template.html"), "utf8")
    .replaceAll("{{LINK_EN}}", config.en.url)
    .replaceAll("{{LINK_RU}}", config.ru.url)
    .replaceAll("{{NAME_EN}}", config.en.file)
    .replaceAll("{{NAME_RU}}", config.ru.file);
  writeFileSync(path.join(docs, "index.html"), html);
  if (built.en !== undefined) {
    copyFileSync(path.join(root, "out", "preview", "en-page-1.png"), path.join(docs, "preview", "resume_page_1.png"));
  }
  console.log("\nPublished to docs/. Commit and push to update GitHub Pages.");
}
