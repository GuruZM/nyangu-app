import type {
  ApiContract,
  AppNotification,
  Inquiry,
  InquiryItem,
  User,
} from "@/api/contract";
import { seededUsers, type SeededUser } from "@/api/mock/fixtures/users";
import { fxData } from "@/api/mock/fixtures/fx";
import { searchSeed } from "@/api/mock/fixtures/search";
import { tenants } from "@/api/mock/fixtures/tenants";
import { brand } from "@/api/mock/fixtures/brand";
import { seedNotificationsFor } from "@/api/mock/fixtures/notifications";

const wait = (min = 200, max = 600) =>
  new Promise((r) => setTimeout(r, Math.random() * (max - min) + min));

const sessionStore = new Map<string, SeededUser>();
const inquiryStore = new Map<string, Inquiry>();
const notificationStore = new Map<string, AppNotification[]>();

function seedInquiryFor(user: SeededUser): Inquiry {
  const items: InquiryItem[] = [];
  user.seedCart.vehicleIds?.forEach((id) => items.push({ kind: "vehicle", vehicleId: id }));
  return {
    id: `inq-${user.id}`,
    items,
    totalUsd: 0,
    status: "draft",
  };
}

function getUser(token: string): SeededUser {
  let u = sessionStore.get(token);
  if (!u) {
    if (!token) throw new Error("Not authenticated");
    u = {
      id: `u-${token.slice(0, 12)}`,
      name: "Guest",
      email: "",
      role: "fresh",
      verified: false,
      memberSince: new Date().getFullYear(),
      currency: "USD",
      savedVehicleIds: [],
      password: "",
      seedCart: {},
    };
    sessionStore.set(token, u);
  }
  return u;
}

function getInquiry(user: SeededUser): Inquiry {
  let inq = inquiryStore.get(user.id);
  if (!inq) {
    inq = seedInquiryFor(user);
    inquiryStore.set(user.id, inq);
  }
  return inq;
}

function getNotifications(user: SeededUser): AppNotification[] {
  let list = notificationStore.get(user.id);
  if (!list) {
    list = seedNotificationsFor(user.id);
    notificationStore.set(user.id, list);
  }
  return list;
}

function publicUser(u: SeededUser): User {
  const { password: _pw, seedCart: _sc, ...rest } = u;
  return rest;
}

export const mockApi: ApiContract = {
  auth: {
    async signIn({ email, password }) {
      await wait();
      const u = seededUsers.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (!u || u.password !== password) throw new Error("Invalid email or password");
      const token = `tok-${u.id}-${Date.now()}`;
      sessionStore.set(token, u);
      return { token, user: publicUser(u) };
    },
    async register({ name, email, phone, password }) {
      await wait();
      const existing = seededUsers.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (existing) throw new Error("An account with that email already exists");
      const transient: SeededUser = {
        id: `u-${Date.now()}`,
        name,
        email,
        phone,
        role: "fresh",
        verified: false,
        memberSince: new Date().getFullYear(),
        currency: "USD",
        savedVehicleIds: [],
        password,
        seedCart: {},
      };
      const token = `tok-${transient.id}`;
      sessionStore.set(token, transient);
      return { token, user: publicUser(transient) };
    },
    async signInWithGoogle() {
      await wait();
      const u = seededUsers.find((x) => x.email === "demo@nyangu.com");
      if (!u) throw new Error("Demo user not seeded");
      const token = `tok-google-${u.id}-${Date.now()}`;
      sessionStore.set(token, u);
      return { token, user: publicUser(u) };
    },
    async me(token) {
      await wait(80, 200);
      const u = getUser(token);
      return publicUser(u);
    },
    async signOut(token) {
      await wait(80, 160);
      sessionStore.delete(token);
    },
    async forgotPassword({ email }) {
      await wait();
      if (!email.includes("@") || email.length < 5) {
        throw new Error("Enter a valid email address");
      }
      return { ok: true as const };
    },
  },
  tenants: {
    async list() {
      await wait(120, 300);
      return tenants.filter((t) => t.status === "active");
    },
  },
  brand: {
    async get() {
      await wait(80, 200);
      return { ...brand };
    },
  },
  vehicles: {
    async list() {
      throw new Error("Vehicles API is real; mock is not available");
    },
    async byId() {
      throw new Error("Vehicles API is real; mock is not available");
    },
    async families(_opts) {
      throw new Error("Vehicles API is real; mock is not available");
    },
  },
  inquiries: {
    async current(token) {
      await wait(120, 300);
      const u = getUser(token);
      return getInquiry(u);
    },
    async addVehicle(token, vehicleId) {
      await wait(150, 350);
      const u = getUser(token);
      const inq = getInquiry(u);
      if (!inq.items.find((i) => i.vehicleId === vehicleId)) {
        inq.items.push({ kind: "vehicle", vehicleId });
      }
      return inq;
    },
    async remove(token, item) {
      await wait(120, 280);
      const u = getUser(token);
      const inq = getInquiry(u);
      inq.items = inq.items.filter((i) => i.vehicleId !== item.vehicleId);
      return inq;
    },
    async submit(token) {
      await wait(400, 800);
      const u = getUser(token);
      const inq = getInquiry(u);
      const submitted: Inquiry = {
        ...inq,
        status: "submitted",
        submittedAt: Date.now(),
      };
      const fresh: Inquiry = { id: `inq-${u.id}-${Date.now()}`, items: [], totalUsd: 0, status: "draft" };
      inquiryStore.set(u.id, fresh);
      return submitted;
    },
  },
  fx: {
    async rates() {
      await wait(80, 200);
      return { base: fxData.base, rates: { ...fxData.rates } };
    },
  },
  search: {
    async suggestions() {
      await wait(80, 200);
      return JSON.parse(JSON.stringify(searchSeed));
    },
  },
  notifications: {
    async list(token) {
      await wait(100, 240);
      const u = getUser(token);
      return getNotifications(u)
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    async markRead(token, id) {
      await wait(60, 140);
      const u = getUser(token);
      const list = getNotifications(u);
      const idx = list.findIndex((n) => n.id === id);
      if (idx >= 0) list[idx] = { ...list[idx], read: true };
    },
    async markAllRead(token) {
      await wait(80, 180);
      const u = getUser(token);
      const list = getNotifications(u);
      for (let i = 0; i < list.length; i++) list[i] = { ...list[i], read: true };
    },
  },
};
