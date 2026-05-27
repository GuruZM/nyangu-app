export type Currency = "USD" | "ZMW";

export type Make = "Mercedes-Benz" | "Range Rover";

export type VehicleBadge = "FEATURED" | "NEW" | "AMG";

export type Vehicle = {
  id: string;
  make: Make;
  family: string;
  model: string;
  year: number;
  km: number;
  fuel: "Petrol" | "Diesel" | "Hybrid" | "Electric";
  transmission: "Auto" | "Manual";
  priceUsd: number;
  vin: string;
  photos: string[];
  badges?: VehicleBadge[];
  syncedAt: number;
  body: string;
  drivetrain: string;
  colour: string;
};

export type VehicleFamily = {
  id: string;
  name: string;
  make: Make;
  tagline: string;
  count: number;
};

export type TenantStatus = "pending" | "active" | "suspended";

export type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  logoUrl: string | null;
  primaryColor: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  description: string | null;
  bannerUrls: string[];
  certifiedAt: string | null;
};

export type Role = "member" | "fresh" | "dealer";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  verified: boolean;
  memberSince: number;
  currency: Currency;
  savedVehicleIds: string[];
};

export type Session = {
  token: string;
  user: User;
};

export type InquiryItem = { kind: "vehicle"; vehicleId: string };

export type Inquiry = {
  id: string;
  items: InquiryItem[];
  totalUsd: number;
  submittedAt?: number;
  status: "draft" | "submitted";
};

export type VehicleFilters = {
  make?: Make | "All";
  family?: string | "All";
  tenantId?: string;
  query?: string;
  sort?: "newest" | "priceAsc" | "priceDesc";
};

export type SearchResult = {
  recent: string[];
  trending: { rank: number; term: string; subtitle: string; targetId?: string; targetKind: "vehicle" }[];
};

export type FxResponse = {
  base: Currency;
  rates: Record<Currency, number>;
};

export type Brand = {
  name: string;
  eyebrow: string;
  tagline: string | null;
};

export type NotificationKind = "inquiry" | "arrival" | "dealer" | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  targetVehicleId?: string;
};

export type ApiContract = {
  auth: {
    signIn(input: { email: string; password: string }): Promise<Session>;
    register(input: { name: string; email: string; phone: string; password: string }): Promise<Session>;
    signInWithGoogle(input: { idToken: string; accessToken?: string }): Promise<Session>;
    me(token: string): Promise<User>;
    signOut(token: string): Promise<void>;
    forgotPassword(input: { email: string }): Promise<{ ok: true }>;
  };
  tenants: {
    list(): Promise<Tenant[]>;
  };
  brand: {
    get(): Promise<Brand>;
  };
  vehicles: {
    list(filters?: VehicleFilters): Promise<Vehicle[]>;
    byId(id: string): Promise<Vehicle>;
    families(opts?: { tenantId?: string }): Promise<VehicleFamily[]>;
  };
  inquiries: {
    current(token: string): Promise<Inquiry>;
    addVehicle(token: string, vehicleId: string): Promise<Inquiry>;
    remove(token: string, item: InquiryItem): Promise<Inquiry>;
    submit(token: string): Promise<Inquiry>;
  };
  fx: {
    rates(): Promise<FxResponse>;
  };
  search: {
    suggestions(token: string): Promise<SearchResult>;
  };
  notifications: {
    list(token: string): Promise<AppNotification[]>;
    markRead(token: string, id: string): Promise<void>;
    markAllRead(token: string): Promise<void>;
  };
};
