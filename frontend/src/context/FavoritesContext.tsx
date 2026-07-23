import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

interface FavCtx {
  favorites: string[];
  toggle: (id: string) => void;
  isFav: (id: string) => boolean;
}

const Ctx = createContext<FavCtx | null>(null);
const KEY = "haven_favorites";

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => {
    // Backend integration: sync authenticated favorites; guests keep the original localStorage behavior.
    if (user) api.getFavorites().then(setFavorites).catch(() => undefined);
  }, [user]);
  const toggle = (id: string) =>
    setFavorites((f) => {
      const next = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      if (user) api.toggleFavorite(id).then(setFavorites).catch(() => setFavorites(f));
      return next;
    });
  const isFav = (id: string) => favorites.includes(id);
  return <Ctx.Provider value={{ favorites, toggle, isFav }}>{children}</Ctx.Provider>;
};

export const useFavorites = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useFavorites must be inside FavoritesProvider");
  return c;
};
