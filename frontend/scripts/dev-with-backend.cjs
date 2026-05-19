/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const FRONTEND_DIR = process.cwd();
const ROOT_DIR = path.resolve(FRONTEND_DIR, "..");
const BACKEND_DIR = path.join(ROOT_DIR, "backend");
const DEFAULT_BACKEND_URL = "http://127.0.0.1:8010";
const HEALTH_PATH = "/api/ping";
const STARTUP_TIMEOUT_MS = 20000;
const POLL_INTERVAL_MS = 1000;

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  const env = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;

    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

function getBackendUrl() {
  const envLocal = readEnvFile(path.join(FRONTEND_DIR, ".env.local"));
  const envExample = readEnvFile(path.join(FRONTEND_DIR, ".env.example"));

  return (
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    envLocal.NEXT_PUBLIC_BACKEND_URL ||
    envExample.NEXT_PUBLIC_BACKEND_URL ||
    DEFAULT_BACKEND_URL
  );
}

function parsePort(urlString) {
  const url = new URL(urlString);
  return url.port ? Number(url.port) : (url.protocol === "https:" ? 443 : 80);
}

function checkBackendHealth(baseUrl, timeoutMs = 2500) {
  return new Promise((resolve) => {
    const url = new URL(HEALTH_PATH, baseUrl);
    const req = http.get(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        timeout: timeoutMs,
      },
      (res) => {
        res.resume();
        resolve(res.statusCode && res.statusCode >= 200 && res.statusCode < 300);
      }
    );

    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

function startBackend(port) {
  const host = "127.0.0.1";
  // Use PHP built-in server with public/index.php as router.
  // This avoids needing server.php in the project root.
  const phpArgs = ["-S", `${host}:${port}`, "-t", "public", "public/index.php"];

  const child = spawn("php", phpArgs, {
    cwd: BACKEND_DIR,
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });

  child.unref();
}

async function ensureBackendRunning(baseUrl) {
  const isHealthy = await checkBackendHealth(baseUrl);
  if (isHealthy) {
    console.log(`[dev] Backend already running at ${baseUrl}`);
    return;
  }

  const port = parsePort(baseUrl);
  console.log(`[dev] Backend not running. Starting Laravel on ${baseUrl} ...`);
  startBackend(port);

  const startedAt = Date.now();
  while (Date.now() - startedAt < STARTUP_TIMEOUT_MS) {
    const healthy = await checkBackendHealth(baseUrl);
    if (healthy) {
      console.log(`[dev] Backend is ready at ${baseUrl}`);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error(`Backend did not become ready at ${baseUrl} within ${STARTUP_TIMEOUT_MS / 1000}s.`);
}

function runNextDev() {
  const nextBin = path.join(FRONTEND_DIR, "node_modules", "next", "dist", "bin", "next");
  const args = [nextBin, "dev", ...process.argv.slice(2)];
  const child = spawn(process.execPath, args, {
    cwd: FRONTEND_DIR,
    stdio: "inherit",
    env: process.env,
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

async function main() {
  try {
    const backendUrl = getBackendUrl();
    await ensureBackendRunning(backendUrl);
    runNextDev();
  } catch (error) {
    console.error(`[dev] ${error.message}`);
    process.exit(1);
  }
}

main();
