import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertGithubResource } from "@shared/routes";

export function useGithubResources() {
  return useQuery({
    queryKey: [api.github.list.path],
    queryFn: async () => {
      const res = await fetch(api.github.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch GitHub resources");
      return api.github.list.responses[200].parse(await res.json());
    },
  });
}

export function useAddGithubResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertGithubResource) => {
      const res = await fetch(api.github.add.path, {
        method: api.github.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add resource");
      return api.github.add.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.github.list.path] }),
  });
}

export function useFetchGithubContent() {
  return useMutation({
    mutationFn: async (url: string) => {
      const res = await fetch(api.github.fetch.path, {
        method: api.github.fetch.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch content");
      return api.github.fetch.responses[200].parse(await res.json());
    },
  });
}
