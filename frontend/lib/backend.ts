"use client";

const DEFAULT_BACKEND_URL = "http://127.0.0.1:8010";
const FALLBACK_BACKEND_URLS = [
  DEFAULT_BACKEND_URL,
  "http://localhost:8010",
  "http://127.0.0.1:8000",
  "http://localhost:8000",
];

let cachedBackendUrl: string | null = null;

function normalizeUrl(value: string | undefined | null) {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  return trimmed.replace(/\/+$/, "");
}

function getWindowCandidate() {
  if (typeof window === "undefined") return null;

  const hostname = window.location.hostname;
  if (!hostname) return null;

  // On production (non-localhost), the backend is served from the same origin
  if (hostname !== "localhost" && hostname !== "127.0.0.1") {
    return window.location.origin;
  }

  return normalizeUrl(`http://${hostname}:8010`);
}

export function getBackendCandidates() {
  const candidates = [
    normalizeUrl(process.env.NEXT_PUBLIC_BACKEND_URL),
    getWindowCandidate(),
    ...FALLBACK_BACKEND_URLS,
  ].filter((value): value is string => Boolean(value));

  return [...new Set(candidates)];
}

export function getBackendUrl() {
  return cachedBackendUrl || getBackendCandidates()[0] || DEFAULT_BACKEND_URL;
}

export async function pingBackend(baseUrl: string, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}/api/ping`, {
      signal: controller.signal,
    });

    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveBackendUrl(forceRefresh = false) {
  if (!forceRefresh && cachedBackendUrl) {
    return cachedBackendUrl;
  }

  for (const candidate of getBackendCandidates()) {
    if (await pingBackend(candidate)) {
      cachedBackendUrl = candidate;
      return candidate;
    }
  }

  cachedBackendUrl = getBackendCandidates()[0] || DEFAULT_BACKEND_URL;
  return cachedBackendUrl;
}
