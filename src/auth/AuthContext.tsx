import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, notificationsApi } from "../api/endpoints";
import { clearStoredToken, getStoredToken, setStoredToken } from "../api/tokenStorage";
import { getErrorMessage } from "../api/rpcClient";
import type { LoginInput, RegisterInput, User } from "../api/types";
import { unregisterPushTokenForLogout } from "../notifications/pushRegistration";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      const token = await getStoredToken();
      if (!token) {
        setUser(null);
        return;
      }
      const me = await authApi.me();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await authApi.mobileLogin(input);
    await setStoredToken(result.token);
    setUser(result.user);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const result = await authApi.mobileRegister(input);
    await setStoredToken(result.token);
    setUser(result.user);
  }, []);

  const logout = useCallback(async () => {
    await unregisterPushTokenForLogout().catch(() => {});
    await clearStoredToken();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const me = await authApi.me();
      setUser(me);
    } catch (error) {
      console.warn("[Auth] Failed to refresh user:", getErrorMessage(error));
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function isStaffRole(role: User["role"]): boolean {
  return role === "admin" || role === "employee";
}
