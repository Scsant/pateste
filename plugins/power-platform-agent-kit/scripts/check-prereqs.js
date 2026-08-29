#!/usr/bin/env node

const { spawnSync } = require("node:child_process");

const checks = [];

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    shell: process.platform === "win32",
    timeout: options.timeout ?? 30000
  });

  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout || "",
    stderr: result.stderr || "",
    error: result.error
  };
}

function add(name, ok, detail, fix) {
  checks.push({ name, ok, detail, fix });
}

function commandVersion(name, args, parse) {
  const result = run(name, args);
  if (!result.ok) {
    add(name, false, "not found or not runnable", `Install ${name} and restart the terminal.`);
    return null;
  }

  const raw = `${result.stdout}\n${result.stderr}`.trim();
  const version = parse ? parse(raw) : raw.split(/\r?\n/)[0];
  add(name, true, version || "available");
  return raw;
}

commandVersion("node", ["--version"]);

const dotnetRaw = commandVersion("dotnet", ["--list-sdks"], (raw) => {
  const versions = raw
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/)[0])
    .filter(Boolean);
  const hasModernSdk = versions.some((version) => Number(version.split(".")[0]) >= 10);
  return hasModernSdk
    ? `SDK ${versions[versions.length - 1]} available; .NET 10+ requirement satisfied`
    : `SDKs found: ${versions.join(", ") || "none"}; .NET 10+ required for Canvas Authoring MCP`;
});

if (dotnetRaw && !dotnetRaw.split(/\r?\n/).some((line) => Number(line.trim().split(".")[0]) >= 10)) {
  const dotnetCheck = checks.find((check) => check.name === "dotnet");
  dotnetCheck.ok = false;
  dotnetCheck.fix = "Install the .NET 10 SDK or later.";
}

commandVersion("dnx", ["--help"], (raw) => {
  return /dotnet dnx|Usage:|Uso:/i.test(raw) ? "available" : raw.split(/\r?\n/)[0] || "available";
});

commandVersion("pac", ["help"], (raw) => {
  const match = raw.match(/Version:\s*([^\r\n]+)/i);
  return match ? `PAC CLI ${match[1].trim()}` : "PAC CLI available";
});

commandVersion("az", ["version", "-o", "json"], (raw) => {
  try {
    const parsed = JSON.parse(raw);
    return `Azure CLI ${parsed["azure-cli"] || "available"}`;
  } catch {
    return "Azure CLI available";
  }
});

const pacAuth = run("pac", ["auth", "list"], { timeout: 30000 });
if (pacAuth.ok) {
  // `pac auth list` can include real environment URLs, tenant ids, and user
  // names in tabular output. Only report whether at least one profile appears,
  // never echo the command output into logs or docs.
  const hasProfile = /\bActive\b|\*/i.test(pacAuth.stdout) || pacAuth.stdout.trim().split(/\r?\n/).length > 2;
  add("pac auth", hasProfile, hasProfile ? "at least one profile is configured" : "no PAC auth profiles detected", "Run `pac auth create` for a development or sandbox environment.");
} else {
  add("pac auth", false, "could not inspect PAC auth profiles", "Run `pac auth create`, then retry.");
}

const azAccount = run("az", ["account", "show", "-o", "json"], { timeout: 30000 });
if (azAccount.ok) {
  add("az account", true, "signed in");
} else {
  add("az account", false, "not signed in or no default subscription", "Run `az login` and select the intended subscription.");
}

let failures = 0;
for (const check of checks) {
  const prefix = check.ok ? "PASS" : "FAIL";
  console.log(`${prefix} ${check.name}: ${check.detail}`);
  if (!check.ok) {
    failures += 1;
    if (check.fix) console.log(`  Fix: ${check.fix}`);
  }
}

process.exit(failures === 0 ? 0 : 1);
