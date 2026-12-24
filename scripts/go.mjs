/**
 * Starts the site on a computer that has only Node.js: installs the packages, asks once for
 * the two public Supabase values, and runs the development server. Uses no packages, because
 * it runs before they are installed.
 *
 *   npm run go
 *   npm run go <project URL> <publishable key>
 */
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const envFile = ".env.local";

function stop(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

function run(command, args, options) {
  const { status } = spawnSync(command, args, { stdio: "inherit", ...options });
  if (status !== 0) process.exit(status ?? 1);
}

async function readValues() {
  const [, , url, key] = process.argv;
  if (url && key) return [url, key];
  console.log(
    "\nAsk the project owner for these two values. You enter them only once.\n",
  );
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const values = [
    await prompt.question("Supabase project URL: "),
    await prompt.question("Supabase publishable key: "),
  ];
  prompt.close();
  return values;
}

if (Number(process.versions.node.split(".")[0]) < 24) {
  stop(`Node.js 24 is needed, this is ${process.version}. Get it at https://nodejs.org`);
}

if (!existsSync(envFile)) {
  const [url, key] = (await readValues()).map((value) => value.trim());
  if (!/^https?:\/\/\S+$/.test(url)) stop("The URL must start with https://");
  // Never the secret key: this one is copied into the browser code.
  if (!key.startsWith("sb_publishable_")) {
    stop("The key must start with sb_publishable_. Do not use the secret key.");
  }
  writeFileSync(
    envFile,
    [
      "NEXT_PUBLIC_SITE_URL=http://localhost:3000",
      `NEXT_PUBLIC_SUPABASE_URL=${url}`,
      `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${key}`,
      "",
    ].join("\n"),
  );
}

// npm writes this file last, so a stopped installation starts again.
// npm is a script on Windows, so it needs a shell. Nothing the user typed is passed to it.
if (!existsSync("node_modules/.package-lock.json")) run("npm ci", [], { shell: true });
console.log("\nOpen http://localhost:3000 when it says Ready. Ctrl+C stops it.\n");
run(process.execPath, ["node_modules/next/dist/bin/next", "dev"]);
