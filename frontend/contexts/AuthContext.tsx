"use client";
import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { auth as authApi } from "@/lib/api";
import { resolveBackendUrl } from "@/lib/backend";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  sessionUnavailable: boolean;
  retrySession: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  updateUser: (u: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const inFlight = useRef<AbortController | null>(null);

  const loadUser = useCallback(async (savedToken: string) => {
    inFlight.current?.abort();
    const controller = new AbortController();
    inFlight.current = controller;
    const { signal } = controller;
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    setLoading(true);
    try {
      const backendUrl = await resolveBackendUrl();
      if (signal.aborted) throw new Error("Session check cancelled");
      const res = await fetch(`${backendUrl}/api/auth/me`, {
        signal,
        headers: { Authorization: `Bearer ${savedToken}`, Accept: "application/json" },
      });
      if (inFlight.current !== controller) return;
      if (signal.aborted) throw new Error("Session check timed out");
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("tgs_token");
        document.cookie = "tgs_auth=; path=/; max-age=0; SameSite=Lax";
        setUser(null);
        setToken(null);
        setSessionUnavailable(false);
        return;
      }
      if (!res.ok) throw new Error("Session check unavailable");
      const data = await res.json();
      if (inFlight.current !== controller) return;
      if (signal.aborted) throw new Error("Session check timed out");
      const restored = data.user || data;
      if (!restored || typeof restored.id !== "number" || typeof restored.name !== "string") {
        throw new Error("Invalid session response");
      }
      document.cookie = "tgs_auth=1; path=/; SameSite=Lax";
      setUser(restored);
      setToken(savedToken);
      setSessionUnavailable(false);
    } catch {
      // Preserve the credential, but do not treat an unverified session as signed in.
      if (inFlight.current !== controller) return;
      setUser(null);
      setToken(null);
      setSessionUnavailable(true);
    } finally {
      window.clearTimeout(timeout);
      if (inFlight.current === controller) {
        inFlight.current = null;
        setLoading(false);
      }
    }
  }, []);

  const retrySession = useCallback(() => {
    const saved = localStorage.getItem("tgs_token");
    if (saved) {
      void loadUser(saved);
    } else {
      document.cookie = "tgs_auth=; path=/; max-age=0; SameSite=Lax";
      setSessionUnavailable(false);
      setLoading(false);
    }
  }, [loadUser]);

  useEffect(() => {
    const start = window.setTimeout(retrySession, 0);
    return () => {
      window.clearTimeout(start);
      const pending = inFlight.current;
      inFlight.current = null;
      pending?.abort();
    };
  }, [retrySession]);

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password);
    const t = data.token;
    const u = data.user;
    localStorage.setItem("tgs_token", t);
    // Presence cookie lets Next.js middleware protect /dashboard routes instantly
    document.cookie = "tgs_auth=1; path=/; SameSite=Lax";
    const pending = inFlight.current;
    inFlight.current = null;
    pending?.abort();
    setSessionUnavailable(false);
    setLoading(false);
    setToken(t);
    setUser(u);
  };

  const logout = async () => {
    const pending = inFlight.current;
    inFlight.current = null;
    pending?.abort();
    if (token) {
      try {
        await authApi.logout(token);
      } catch {
        // ignore
      }
    }
    localStorage.removeItem("tgs_token");
    document.cookie = "tgs_auth=; path=/; max-age=0; SameSite=Lax";
    setToken(null);
    setUser(null);
    setSessionUnavailable(false);
    setLoading(false);
  };

  const updateUser = (u: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...u } : null));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, sessionUnavailable, retrySession, login, logout, isAuthenticated: !!user, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
