import { useSearchParams } from "next/navigation";

export function useCampus() {
  return useSearchParams().get("campus") ?? "";
}

export function useCampusHref() {
  const campus = useCampus();

  return (path: string, params: Record<string, string> = {}) => {
    const query = new URLSearchParams({ ...(campus && { campus }), ...params });
    return query.size > 0 ? `${path}?${query}` : path;
  };
}
