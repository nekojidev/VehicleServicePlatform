import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type AuthState = { token: string; username: string } | null;

type AuthContextValue = {
  auth: AuthState;
  setAuth: (auth: AuthState) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [auth, setAuthState] = useState<AuthState>(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    return token && username ? { token, username } : null;
  });

  const setAuth = useCallback((next: AuthState) => {
    if (next) {
      localStorage.setItem("token", next.token);
      localStorage.setItem("username", next.username);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("username");
    }
    setAuthState(next);
  }, []);

  const logout = useCallback(() => setAuth(null), [setAuth]);

  return <AuthContext.Provider value={{ auth, setAuth, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
