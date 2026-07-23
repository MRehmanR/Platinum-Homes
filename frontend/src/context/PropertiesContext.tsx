import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Property } from "@/data/properties";
import { api } from "@/services/api";

interface Ctx {
  properties: Property[];
  isLoading: boolean;
  error: string | null;
  addProperty: (p: Omit<Property, "id" | "images" | "rating">) => Promise<void>;
  updateProperty: (id: string, p: Partial<Omit<Property, "id">>) => Promise<void>;
  removeProperty: (id: string) => Promise<void>;
  refreshProperties: () => Promise<void>;
}
const C = createContext<Ctx | null>(null);

export const PropertiesProvider = ({ children }: { children: ReactNode }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProperties = async () => {
    setIsLoading(true);
    setError(null);
    try {
      setProperties(await api.getProperties());
    } catch (err) {
      setProperties([]);
      setError(err instanceof Error ? err.message : "Unable to load properties from backend");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { refreshProperties(); }, []);

  const addProperty: Ctx["addProperty"] = async (p) => {
    const created = await api.createProperty(p);
    setProperties((items) => [created, ...items]);
  };
  const updateProperty: Ctx["updateProperty"] = async (id, p) => {
    const updated = await api.updateProperty(id, p);
    setProperties((items) => items.map((item) => (item.id === id ? updated : item)));
  };
  const removeProperty = async (id: string) => {
    await api.deleteProperty(id);
    setProperties((items) => items.filter((x) => x.id !== id));
  };

  return <C.Provider value={{ properties, isLoading, error, addProperty, updateProperty, removeProperty, refreshProperties }}>{children}</C.Provider>;
};

export const useProperties = () => {
  const c = useContext(C);
  if (!c) throw new Error("useProperties must be inside PropertiesProvider");
  return c;
};
