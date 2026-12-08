"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { SessionUser } from "./types";
import { api, TOKEN_KEY } from "./api";

interface AuthContext {
  user: SessionUser | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const Context = createContext<AuthContext>(null as unknown as AuthContext);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    const checkSession = token
      ? api<SessionUser>("/auth/profile").then(setUser)
      : Promise.resolve(null);

    checkSession
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const read = await api<{ accessToken: string; user: SessionUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ username, password }),
      },
    );

    localStorage.setItem(TOKEN_KEY, read.accessToken);
    setUser(read.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    window.location.replace("/login");
  }, []);

  return (
    <Context.Provider value={{ user, ready, login, logout }}>
      {children}
    </Context.Provider>
  );
}
