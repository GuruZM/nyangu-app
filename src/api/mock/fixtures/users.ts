import type { User } from "@/api/contract";

export type SeededUser = User & {
  password: string;
  seedCart: { vehicleIds?: string[] };
};

export const seededUsers: SeededUser[] = [
  {
    id: "u-demo",
    name: "Tafadzwa Mwale",
    email: "demo@nyangu.com",
    phone: "+260 977 123 456",
    role: "member",
    verified: true,
    memberSince: 2024,
    currency: "USD",
    savedVehicleIds: [],
    password: "demo1234",
    seedCart: {},
  },
  {
    id: "u-new",
    name: "Chipo Banda",
    email: "new@nyangu.com",
    phone: "+260 966 555 010",
    role: "fresh",
    verified: false,
    memberSince: 2026,
    currency: "USD",
    savedVehicleIds: [],
    password: "demo1234",
    seedCart: {},
  },
  {
    id: "u-dealer",
    name: "Brighton Dealership Group",
    email: "dealer@nyangu.com",
    phone: "+27 11 234 5678",
    role: "dealer",
    verified: true,
    memberSince: 2023,
    currency: "USD",
    savedVehicleIds: [],
    password: "demo1234",
    seedCart: {},
  },
];
