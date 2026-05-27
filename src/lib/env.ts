import type { ApiContract } from "@/api/contract";
import { mockApi } from "@/api/mock";
import { apiBaseUrl, realAuthApi, realBrandApi, realFxApi, realTenantsApi, realVehiclesApi } from "@/api/client";

export { apiBaseUrl };

export const useMockAuth = process.env.EXPO_PUBLIC_USE_MOCK_AUTH === "1";
export const useMockFx = process.env.EXPO_PUBLIC_USE_MOCK_FX === "1";
export const useMockTenants = process.env.EXPO_PUBLIC_USE_MOCK_TENANTS === "1";
export const useMockBrand = process.env.EXPO_PUBLIC_USE_MOCK_BRAND === "1";

export const api: ApiContract = {
  auth: useMockAuth ? mockApi.auth : realAuthApi,
  tenants: useMockTenants ? mockApi.tenants : realTenantsApi,
  brand: useMockBrand ? mockApi.brand : realBrandApi,
  vehicles: realVehiclesApi,
  inquiries: mockApi.inquiries,
  fx: useMockFx ? mockApi.fx : realFxApi,
  search: mockApi.search,
  notifications: mockApi.notifications,
};
