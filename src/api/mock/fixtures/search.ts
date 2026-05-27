import type { SearchResult } from "@/api/contract";

export const searchSeed: SearchResult = {
  recent: ["G-Class", "AMG G 63", "Velar", '21" wheels', "S 580"],
  trending: [
    { rank: 1, term: "AMG G 63", subtitle: "Most viewed today", targetId: "mb-amg-g63-2023-01", targetKind: "vehicle" },
    { rank: 2, term: "Defender 110", subtitle: "Trending up", targetId: "rr-defender-110-2024-01", targetKind: "vehicle" },
    { rank: 3, term: "S 580", subtitle: "New this week", targetId: "mb-s580-2024-01", targetKind: "vehicle" },
  ],
};
