"use client";
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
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

  const loadUser = useCallback(async (savedToken: string) => {
    try {
      const backendUrl = await resolveBackendUrl();
      const res = await fetch(`${backendUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${savedToken}`, Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Unauthorized");
      const data = await res.json();
      setUser(data.user || data);
      setToken(savedToken);
    } catch {
      localStorage.removeItem("tgs_token");
      setUser(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("tgs_token");
    if (saved) {
      // Restore presence cookie in case browser cleared it (e.g. private-mode restart)
      document.cookie = "tgs_auth=1; path=/; SameSite=Lax";
      loadUser(saved).finally(() => setLoading(false));
    } else {
      document.cookie = "tgs_auth=; path=/; max-age=0; SameSite=Lax";
      setLoading(false);
    }
  }, [loadUser]);

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password);
    const t = data.token;
    const u = data.user;
    localStorage.setItem("tgs_token", t);
    // Presence cookie lets Next.js middleware protect /dashboard routes instantly
    document.cookie = "tgs_auth=1; path=/; SameSite=Lax";
    setToken(t);
    setUser(u);
  };

  const logout = async () => {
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
  };

  const updateUser = (u: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...u } : null));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isAuthenticated: !!user, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
