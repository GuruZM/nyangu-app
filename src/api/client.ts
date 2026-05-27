import { Platform } from "react-native";
import type {
  ApiContract,
  AppNotification,
  Brand,
  Currency,
  NotificationKind,
  Role,
  Session,
  Tenant,
  TenantStatus,
  User,
  Vehicle,
  VehicleBadge,
  VehicleFamily,
  VehicleFilters,
} from "@/api/contract";

const DEFAULT_BASE_URL = Platform.select({
  ios: "http://localhost:8000/api/v1",
  android: "http://10.0.2.2:8000/api/v1",
  default: "http://localhost:8000/api/v1",
});

export const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_BASE_URL;

const apiOrigin = (() => {
  try {
    const u = new URL(apiBaseUrl);
    return `${u.protocol}//${u.host}`;
  } catch {
    return apiBaseUrl.replace(/\/api\/.*$/, "");
  }
})();

const HERD_HOST_RE = /^https?:\/\/nyanguauto\.test/i;

function rewriteAssetUrl<T extends string | null | undefined>(url: T): T {
  if (!url) return url;
  return url.replace(HERD_HOST_RE, apiOrigin) as T;
}

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const message =
      (data && (data.message as string)) ||
      (res.status === 401 ? "Unauthenticated" : `Request failed (${res.status})`);
    throw new ApiError(message, res.status, data?.errors);
  }
  return data as T;
}

function safeJson(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function deviceName(): string {
  return `expo-${Platform.OS}`;
}

type LaravelUser = {
  id: number;
  name: string;
  email: string;
  role: "nyangu_admin" | "vendor_admin" | "vendor_staff" | "buyer";
  email_verified_at: string | null;
  created_at: string | null;
};

function mapRole(role: LaravelUser["role"], verified: boolean): Role {
  if (role === "vendor_admin" || role === "vendor_staff" || role === "nyangu_admin") return "dealer";
  return verified ? "member" : "fresh";
}

function adaptUser(u: LaravelUser): User {
  const verified = u.email_verified_at !== null;
  const memberSince = u.created_at ? new Date(u.created_at).getFullYear() : new Date().getFullYear();
  return {
    id: String(u.id),
    name: u.name,
    email: u.email,
    role: mapRole(u.role, verified),
    verified,
    memberSince,
    currency: "USD" satisfies Currency,
    savedVehicleIds: [],
  };
}

export const realAuthApi: ApiContract["auth"] = {
  async signIn({ email, password }) {
    const res = await request<{ token: string; user: LaravelUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, device_name: deviceName() }),
    });
    return { token: res.token, user: adaptUser(res.user) } satisfies Session;
  },
  async register({ name, email, password }) {
    const res = await request<{ token: string; user: LaravelUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: password,
        device_name: deviceName(),
      }),
    });
    return { token: res.token, user: adaptUser(res.user) } satisfies Session;
  },
  async signInWithGoogle({ idToken, accessToken }) {
    const res = await request<{ token: string; user: LaravelUser }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({
        id_token: idToken,
        access_token: accessToken,
        device_name: deviceName(),
      }),
    });
    return { token: res.token, user: adaptUser(res.user) } satisfies Session;
  },
  async me() {
    const res = await request<{ data: LaravelUser } | LaravelUser>("/auth/me");
    const user = "data" in (res as any) ? (res as { data: LaravelUser }).data : (res as LaravelUser);
    return adaptUser(user);
  },
  async signOut() {
    await request<{ message: string }>("/auth/logout", { method: "POST" });
  },
  async forgotPassword({ email }) {
    await request<{ message?: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return { ok: true as const };
  },
};

export const realFxApi: ApiContract["fx"] = {
  async rates() {
    return request("/fx/rates");
  },
};

type LaravelTenant = {
  id: number;
  name: string;
  slug: string;
  status: TenantStatus;
  logo_url: string | null;
  primary_color: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  description: string | null;
  banner_urls: string[] | null;
  certified_at: string | null;
};

function adaptTenant(t: LaravelTenant): Tenant {
  return {
    id: String(t.id),
    name: t.name,
    slug: t.slug,
    status: t.status,
    logoUrl: rewriteAssetUrl(t.logo_url),
    primaryColor: t.primary_color,
    address: t.address,
    phone: t.phone,
    email: t.email,
    description: t.description ?? null,
    bannerUrls: (t.banner_urls ?? []).map(rewriteAssetUrl),
    certifiedAt: t.certified_at,
  };
}

export const realTenantsApi: ApiContract["tenants"] = {
  async list() {
    const res = await request<{ data: LaravelTenant[] } | LaravelTenant[]>("/tenants");
    const rows = Array.isArray(res) ? res : res.data;
    return rows.map(adaptTenant);
  },
};

type LaravelBrand = {
  name: string;
  eyebrow: string;
  tagline: string | null;
};

export const realBrandApi: ApiContract["brand"] = {
  async get() {
    const res = await request<{ data: LaravelBrand } | LaravelBrand>("/brand");
    const b = "data" in (res as any) ? (res as { data: LaravelBrand }).data : (res as LaravelBrand);
    return { name: b.name, eyebrow: b.eyebrow, tagline: b.tagline } satisfies Brand;
  },
};

type LaravelVehicle = {
  id: string;
  make: Vehicle["make"];
  family: string;
  model: string;
  year: number;
  km: number;
  fuel: Vehicle["fuel"];
  transmission: Vehicle["transmission"];
  price_usd: number;
  vin: string;
  photos: string[];
  badges: VehicleBadge[] | null;
  synced_at: number;
  body: string;
  drivetrain: string;
  colour: string;
};

type LaravelVehicleFamily = {
  id: string;
  name: string;
  make: Vehicle["make"];
  tagline: string;
  count: number;
};

function unwrap<T>(res: { data: T } | T): T {
  return res && typeof res === "object" && "data" in (res as any)
    ? (res as { data: T }).data
    : (res as T);
}

function adaptVehicle(v: LaravelVehicle): Vehicle {
  return {
    id: v.id,
    make: v.make,
    family: v.family,
    model: v.model,
    year: v.year,
    km: v.km,
    fuel: v.fuel,
    transmission: v.transmission,
    priceUsd: v.price_usd,
    vin: v.vin,
    photos: (v.photos ?? []).map(rewriteAssetUrl),
    badges: v.badges ?? undefined,
    syncedAt: v.synced_at,
    body: v.body,
    drivetrain: v.drivetrain,
    colour: v.colour,
  };
}

function buildVehicleQuery(filters?: VehicleFilters): string {
  const params = new URLSearchParams();
  if (filters?.make && filters.make !== "All") params.set("make", filters.make);
  if (filters?.family && filters.family !== "All") params.set("family", filters.family);
  if (filters?.query) params.set("q", filters.query);
  if (filters?.sort) params.set("sort", filters.sort);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const realVehiclesApi: ApiContract["vehicles"] = {
  async list(filters) {
    const path = filters?.tenantId
      ? `/tenants/${filters.tenantId}/vehicles`
      : "/vehicles";
    const res = await request<{ data: LaravelVehicle[] } | LaravelVehicle[]>(
      `${path}${buildVehicleQuery(filters)}`,
    );
    const rows = unwrap(res);
    return rows.map(adaptVehicle);
  },
  async byId(id) {
    const res = await request<{ data: LaravelVehicle } | LaravelVehicle>(`/vehicles/${id}`);
    return adaptVehicle(unwrap(res));
  },
  async families(opts) {
    const path = opts?.tenantId
      ? `/tenants/${opts.tenantId}/vehicles/families`
      : "/vehicles/families";
    const res = await request<{ data: LaravelVehicleFamily[] } | LaravelVehicleFamily[]>(
      path,
    );
    const rows = unwrap(res);
    return rows.map<VehicleFamily>((f) => ({
      id: f.id,
      name: f.name,
      make: f.make,
      tagline: f.tagline,
      count: f.count,
    }));
  },
};

type LaravelNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  created_at: number;
  read: boolean;
  target_vehicle_id?: string | null;
};

function adaptNotification(n: LaravelNotification): AppNotification {
  return {
    id: n.id,
    kind: n.kind,
    title: n.title,
    body: n.body,
    createdAt: n.created_at,
    read: n.read,
    targetVehicleId: n.target_vehicle_id ?? undefined,
  };
}

export const realNotificationsApi: ApiContract["notifications"] = {
  async list() {
    const res = await request<{ data: LaravelNotification[] } | LaravelNotification[]>(
      "/notifications",
    );
    return unwrap(res).map(adaptNotification);
  },
  async markRead(_token, id) {
    await request<{ message?: string }>(`/notifications/${id}/read`, { method: "POST" });
  },
  async markAllRead() {
    await request<{ message?: string }>("/notifications/read-all", { method: "POST" });
  },
};
