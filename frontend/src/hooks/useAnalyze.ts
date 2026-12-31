import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  analyzeHabits,
  analyzeWeekly,
  getAnalyze,
  getCoachQuota,
  getWeekly,
} from "../api/coach";
import type { CoachQuota } from "../types";

export type AnalyzeVariables = {
  token: string;
  model: string;
  provider: string;
};

export function useAnalyze() {
  const queryClient = useQueryClient();

  return useMutation<string, Error, AnalyzeVariables>({
    mutationKey: ["analyze-habits"],
    mutationFn: ({ token, model, provider }) =>
      analyzeHabits(token, model, provider),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["get-coach-quota", variables.token],
      }),
  });
}

export function useGetAnalyze(token: string | null) {
  return useQuery<string | null>({
    queryKey: ["get-analyze", token],
    queryFn: () => getAnalyze(token),
    enabled: Boolean(token),
  });
}

export function useGetCoachQuota(token: string | null) {
  return useQuery<CoachQuota | null>({
    queryKey: ["get-coach-quota", token],
    queryFn: () => getCoachQuota(token),
    enabled: Boolean(token),
  });
}

export function useWeekly() {
  const queryClient = useQueryClient();

  return useMutation<string, Error, AnalyzeVariables>({
    mutationKey: ["analyze-weekly"],
    mutationFn: ({ token, model, provider }) =>
      analyzeWeekly(token, model, provider),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["get-coach-quota", variables.token],
      }),
  });
}

export function useGetWeekly(token: string | null) {
  return useQuery<string | null>({
    queryKey: ["get-weekly", token],
    queryFn: () => getWeekly(token),
    enabled: Boolean(token),
  });
}
