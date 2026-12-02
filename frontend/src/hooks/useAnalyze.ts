import { useMutation, useQuery } from "@tanstack/react-query";
import { analyzeHabits, getAnalyze } from "../api/coach";

export type AnalyzeVariables = {
  token: string;
  model: string;
};

export function useAnalyze() {
  return useMutation<string, Error, AnalyzeVariables>({
    mutationKey: ["analyze-habits"],
    mutationFn: ({ token, model }) => analyzeHabits(token, model),
  });
}

export function useGetAnalyze(token: string | null) {
  return useQuery<string | null>({
    queryKey: ["get-analyze", token],
    queryFn: () => getAnalyze(token),
    enabled: Boolean(token),
  });
}
