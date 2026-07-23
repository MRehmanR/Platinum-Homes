import { Property } from "@/data/properties";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const TOKEN_KEY = "platinum_access_token";

export interface ApiUser {
  name: string;
  email: string;
  isAdmin: boolean;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: ApiUser;
}

// Backend integration: normalizes legacy listing values while keeping properties database-driven.
const normalizeProperty = (property: Property): Property => {
  const listing = property.listing as string;
  return {
    ...property,
    listing: listing === "Buy" ? "Sale" : property.listing,
    images: property.images?.length ? property.images : [property.image],
  };
};

const authHeaders = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "API request failed" }));
    throw new Error(error.detail || "API request failed");
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

const storeAuth = (payload: AuthResponse) => {
  localStorage.setItem(TOKEN_KEY, payload.access_token);
  return payload.user;
};

export const api = {
  async getProperties(): Promise<Property[]> {
    const data = await request<{ items: Property[] }>("/properties");
    return data.items.map(normalizeProperty);
  },

  async createProperty(property: Omit<Property, "id" | "images" | "rating">): Promise<Property> {
    const created = await request<Property>("/properties", {
      method: "POST",
      body: JSON.stringify({ ...property, images: [property.image], rating: 4.7 }),
    });
    return normalizeProperty(created);
  },

  async deleteProperty(id: string): Promise<void> {
    await request<void>(`/properties/${id}`, { method: "DELETE" });
  },

  async updateProperty(id: string, property: Partial<Omit<Property, "id">>): Promise<Property> {
    const updated = await request<Property>(`/properties/${id}`, {
      method: "PATCH",
      body: JSON.stringify(property),
    });
    return normalizeProperty(updated);
  },

  async login(email: string, password: string): Promise<ApiUser> {
    return storeAuth(await request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }));
  },

  async signup(name: string, email: string, password: string): Promise<ApiUser> {
    return storeAuth(await request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }));
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },

  async getFavorites(): Promise<string[]> {
    const data = await request<{ favorites: string[] }>("/favorites");
    return data.favorites;
  },

  async toggleFavorite(propertyId: string): Promise<string[]> {
    const data = await request<{ favorites: string[] }>("/favorites/toggle", {
      method: "POST",
      body: JSON.stringify({ property_id: propertyId }),
    });
    return data.favorites;
  },

  async sendInquiry(propertyId: string, message: string): Promise<void> {
    await request(`/properties/${propertyId}/inquiries`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  },
};
