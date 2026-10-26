"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { resolveBackendUrl } from "@/lib/backend";

export type Account = { id: number; email: string; label: string; verified_at: string };
export type Folder = { id: string; name: string; role: string };
export type Summary = { reference: string; subject: string; from: string; date: string | null; seen: boolean; flagged: boolean };
export type Message = { reference: string; subject: string; from: string[]; to: string[]; reply_to: string[]; date: string; body: string; truncated: boolean; attachments: { part: string; name: string; bytes: number }[] };
export type Draft = { id: number; content: { to: string; subject: string; body: string }; status: string; review_token: string; sent_at: string | null };

export function useMailboxRequest() {
  const { token } = useAuth();
  return useCallback(async (path: string, options: RequestInit = {}) => {
    if (!token) throw new Error("Sign in to access your mailboxes.");
    const base = await resolveBackendUrl();
    const response = await fetch(`${base}/api/dashboard/mailbox${path}`, {
      ...options, cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers },
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || `Mailbox request failed (${response.status}).`);
    }
    return response;
  }, [token]);
}

// Key each result to its request. Old mail never flashes after a folder/account switch.
export function useMailboxData<T>(path: string, revision = 0) {
  const request = useMailboxRequest();
  const [state, setState] = useState<{ path: string; revision: number; data: T | null; error: string }>({ path: "", revision: -1, data: null, error: "" });
  useEffect(() => {
    const controller = new AbortController();
    request(path, { signal: controller.signal }).then(r => r.json()).then((data: T) => {
      if (!controller.signal.aborted) setState({ path, revision, data, error: "" });
    }).catch((e: Error) => {
      if (!controller.signal.aborted) setState({ path, revision, data: null, error: e.message });
    });
    return () => controller.abort();
  }, [path, revision, request]);
  const current = state.path === path && state.revision === revision;
  return { data: current ? state.data : null, error: current ? state.error : "", loading: !current };
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The mailbox request could not be completed.";
}
