import { useQuery } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL;

export function useCompanySettings() {
  return useQuery<Record<string, string>>({
    queryKey: ["settings"],
    queryFn: async () => {
      const r = await fetch(`${BASE}api/settings`);
      return r.json();
    },
    staleTime: 30_000,
  });
}

export function getCompanyName(settings?: Record<string, string>): string {
  return settings?.company_name || "AI Sales Agent";
}
