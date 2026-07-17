"use client";
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface ClientProfile {
  id: number;
  name: string;
  email: string;
  company: string | null;
}

interface ClientAuthType {
  client: ClientProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const ClientAuthContext = createContext<ClientAuthType | null>(null);
const TOKEN_KEY = "tgs_client_token"; // distinct from the admin "tgs_token"
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

export function ClientAuthProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<ClientProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async (t: string) => {
    try {
      const res = await fetch(`${BACKEND}/api/client/me`, {
        headers: { Authorization: `Bearer ${t}`, Accept: "application/json" },
      });
      if (!res.ok) throw new Error("unauthorized");
      setClient(await res.json());
      setToken(t);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setClient(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved) loadMe(saved);
    else setLoading(false);
  }, [loadMe]);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${BACKEND}/api/client/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || "Login failed");
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setClient(data.client);
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch(`${BACKEND}/api/client/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        });
      } catch {
        /* ignore */
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setClient(null);
  };

  return (
    <ClientAuthContext.Provider value={{ client, token, loading, login, logout, isAuthenticated: !!client }}>
      {children}
    </ClientAuthContext.Provider>
  );
}

export function useClientAuth() {
  const ctx = useContext(ClientAuthContext);
  if (!ctx) throw new Error("useClientAuth must be used within ClientAuthProvider");
  return ctx;
}
