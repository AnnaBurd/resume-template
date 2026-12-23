// One-time setup: downloads the Tectonic LaTeX engine into .tools/ and the fonts into fonts/.
// Nothing is installed system-wide. Re-running skips whatever is already in place.
// Usage: npm run setup
import { execFileSync } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, rmSync, readdirSync, statSync, chmodSync } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TECTONIC_VERSION = "0.17.0";

const tectonicTargets = {
  "win32-x64": "x86_64-pc-windows-msvc.zip",
  "darwin-x64": "x86_64-apple-darwin.tar.gz",
  "darwin-arm64": "aarch64-apple-darwin.tar.gz",
  "linux-x64": "x86_64-unknown-linux-musl.tar.gz",
  "linux-arm64": "aarch64-unknown-linux-musl.tar.gz",
};

const fonts = {
  "PT_Sans-Web-Regular.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/PT_Sans-Web-Regular.ttf",
  "PT_Sans-Web-Bold.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/PT_Sans-Web-Bold.ttf",
  "PT_Sans-Web-Italic.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/PT_Sans-Web-Italic.ttf",
  "PT_Sans-Web-BoldItalic.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/PT_Sans-Web-BoldItalic.ttf",
  "OpenSans-Bold.ttf": "https://raw.githubusercontent.com/googlefonts/opensans/main/fonts/ttf/OpenSans-Bold.ttf",
  "OpenSans-ExtraBold.ttf": "https://raw.githubusercontent.com/googlefonts/opensans/main/fonts/ttf/OpenSans-ExtraBold.ttf",
  "OFL.txt": "https://raw.githubusercontent.com/google/fonts/main/ofl/ptsans/OFL.txt",
};

async function download(url, target) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}): ${url}`);
  }
  await pipeline(Readable.fromWeb(response.body), createWriteStream(target));
  console.log(`  ${path.relative(root, target)} (${(statSync(target).size / 1e6).toFixed(1)} MB)`);
}

export function tectonicBinary() {
  const name = process.platform === "win32" ? "tectonic.exe" : "tectonic";
  return path.join(root, ".tools", "tectonic", name);
}

async function setupTectonic() {
  const binary = tectonicBinary();
  if (existsSync(binary)) {
    console.log(`Tectonic: already in ${path.relative(root, binary)}`);
    return;
  }
  const target = tectonicTargets[`${process.platform}-${process.arch}`];
  if (target === undefined) {
    throw new Error(`No Tectonic build listed for ${process.platform}-${process.arch}; see https://tectonic-typesetting.github.io/`);
  }
  const archiveName = `tectonic-${TECTONIC_VERSION}-${target}`;
  const url = `https://github.com/tectonic-typesetting/tectonic/releases/download/tectonic%40${TECTONIC_VERSION}/${archiveName}`;
  const dir = path.dirname(binary);
  mkdirSync(dir, { recursive: true });
  const archive = path.join(dir, archiveName);
  console.log(`Tectonic ${TECTONIC_VERSION}: downloading`);
  await download(url, archive);
  // Windows ships bsdtar (reads .zip); a GNU tar from Git Bash earlier on PATH does not
  const tar = process.platform === "win32" ? path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
  execFileSync(tar, ["-xf", archiveName], { cwd: dir, stdio: "inherit" });
  rmSync(archive);
  if (process.platform !== "win32") {
    chmodSync(binary, 0o755);
  }
  console.log(`  unpacked: ${readdirSync(dir).join(", ")}`);
}

async function setupFonts() {
  const dir = path.join(root, "fonts");
  mkdirSync(dir, { recursive: true });
  const missing = Object.entries(fonts).filter(([file]) => !existsSync(path.join(dir, file)));
  if (missing.length === 0) {
    console.log("Fonts: already in fonts/");
    return;
  }
  console.log("Fonts: downloading");
  for (const [file, url] of missing) {
    await download(url, path.join(dir, file));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await setupTectonic();
  await setupFonts();
  console.log("\nDone. Build the CVs with: npm run build");
  console.log("The first build downloads the LaTeX packages it needs into Tectonic's cache; later builds work offline.");
}
