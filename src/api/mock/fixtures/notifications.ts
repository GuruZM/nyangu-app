import type { AppNotification } from "@/api/contract";

const HOUR = 60 * 60 * 1000;

export function seedNotificationsFor(userId: string): AppNotification[] {
  const now = Date.now();
  return [
    {
      id: `n-${userId}-1`,
      kind: "system",
      title: "Welcome to Nyangu",
      body: "Your account is ready. Browse certified inventory and reserve any vehicle to start an inquiry.",
      createdAt: now - 48 * HOUR,
      read: true,
    },
    {
      id: `n-${userId}-2`,
      kind: "arrival",
      title: "Fresh arrival in your watchlist",
      body: "A handpicked Mercedes-Benz GLE 53 AMG just landed at Salux Auto.",
      createdAt: now - 26 * HOUR,
      read: false,
      targetVehicleId: "v-gle53",
    },
    {
      id: `n-${userId}-3`,
      kind: "dealer",
      title: "Salux Auto sent a message",
      body: "Service history and inspection report are ready on the unit you reserved.",
      createdAt: now - 5 * HOUR,
      read: false,
    },
    {
      id: `n-${userId}-4`,
      kind: "inquiry",
      title: "Inquiry update",
      body: "Your dealer marked your inquiry as in-progress and will call within 24 hours.",
      createdAt: now - 90 * 60 * 1000,
      read: false,
    },
    {
      id: `n-${userId}-5`,
      kind: "arrival",
      title: "Price refresh",
      body: "Two Range Rover Sport units had their asking price refreshed this morning.",
      createdAt: now - 35 * 60 * 1000,
      read: false,
    },
  ];
}
