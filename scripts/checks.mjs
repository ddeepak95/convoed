import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { selectChecks } from "./select-checks.mjs";

const [mode, ...args] = process.argv.slice(2);
const dry = args.includes("--dry-run");
const merge = mode === "merge";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const base = merge ? git("merge-base", "origin/main", "HEAD").trim() : "HEAD";
const files = [...new Set([
  ...git("diff", "--name-only", "--no-renames", "-z", base).split("\0"),
  ...git("ls-files", "--others", "--exclude-standard", "-z").split("\0"),
].filter(Boolean))];
const testFiles = readdirSync("scripts").filter(file => /^test-.*\.(ts|mjs)$/.test(file));
const available = testFiles.map(file => file.slice(5, file.lastIndexOf(".")));
const checks = selectChecks(files, available, merge, args.filter(arg => arg !== "--dry-run"));

function run(command, ...params) {
  console.log("+", command === process.execPath ? "node" : command, ...params);
  if (dry) return;
  const result = spawnSync(command, params, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const node = (...params) => run(process.execPath, ...params);
const npm = name => node(process.env.npm_execpath, "run", name);

// Do not pass development overrides or credentials on to the production build.
if (!dry && (checks.has("elevenlabs") || checks.has("chatbot-public-api"))) {
  const { default: nextEnv } = await import("@next/env");
  const { combinedEnv: env } = nextEnv.loadEnvConfig(process.cwd(), true);
  const local = env.NEXT_PUBLIC_USE_LOCAL_SUPABASE === "true" &&
    /^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(env.NEXT_PUBLIC_SUPABASE_LOCAL_URL ?? "");
  nextEnv.resetEnv();
  if (!local) throw new Error("Integration checks require local Supabase. See dev-docs/guides/supabase-setup.md.");
}

if (!files.length && !merge && !checks.size) console.log("No pending changes.");
run("git", "diff", "--check", base);
if (checks.has("docs")) node("scripts/check-docs.mjs");
if (checks.has("code")) {
  const lint = files.filter(f => /\.[cm]?[jt]sx?$/.test(f) && existsSync(f));
  if (lint.length) node("node_modules/eslint/bin/eslint.js", "--", ...lint);
  node("node_modules/typescript/bin/tsc", "--noEmit");
}
if (checks.has("locales")) npm("validate:locales");
if (checks.has("ai") && !merge) npm("validate:ai-metering");
if (checks.has("db")) npm("test:db");

// React DOM rendering and server-only modules require different export conditions.
const server = new Set(["ai-local-logging", "ai-provider-inheritance", "elevenlabs",
  "gemini-tts", "live-feedback", "local-setup", "class-navigation-server"]);
for (const serverOnly of [false, true]) {
  const tests = testFiles.filter((_, i) => checks.has(available[i]) && server.has(available[i]) === serverOnly);
  if (tests.length) node(...(serverOnly ? ["--conditions=react-server"] : []),
    "--import", "tsx", "--test", ...tests.map(file => "scripts/" + file));
}
if (checks.has("class-document-conversion")) node("--import", "tsx", "scripts/validate-class-document-index.ts");
if (merge) npm("build"); // prebuild already validates AI metering.
