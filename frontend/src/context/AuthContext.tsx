import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/services/api";

interface User { name: string; email: string; isAdmin: boolean; }
interface AuthCtx {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "platinum_user";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
  });
  useEffect(() => {
    if (user) localStorage.setItem(KEY, JSON.stringify(user));
    else localStorage.removeItem(KEY);
  }, [user]);
  return (
    <Ctx.Provider value={{
      user,
      login: async (email, password) => {
        // Backend integration: authenticate with FastAPI/JWT and preserve the same user shape used by the UI.
        const nextUser = await api.login(email, password);
        setUser(nextUser);
        return nextUser;
      },
      signup: async (name, email, password) => {
        // Backend integration: register with FastAPI/JWT and preserve existing UI behavior.
        const nextUser = await api.signup(name, email, password);
        setUser(nextUser);
        return nextUser;
      },
      logout: () => {
        api.logout();
        setUser(null);
      },
    }}>{children}</Ctx.Provider>
  );
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
};
