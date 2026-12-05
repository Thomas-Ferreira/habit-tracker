import { useQuery } from "@tanstack/react-query";
import { getLLMS } from "../api/llms";
import type { AiCoach } from "../types";

export function useLLMs(token: string | null) {
  return useQuery<AiCoach[] | null>({
    queryKey: ["get-llms", token],
    queryFn: () => getLLMS(token),
    enabled: Boolean(token),
  });
}
