import { FaChartLine } from "react-icons/fa";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../common/button";
import { useAuth } from "../hooks/useAuth";
import {
  useAnalyze,
  useGetAnalyze,
  useGetCoachQuota,
} from "../hooks/useAnalyze";
import type { LLMModelOption } from "../types";
import { useLLMs } from "../hooks/useLLMs";
import { CoachToolbar } from "../components/coach/CoachToolbar";
import { CoachConversation } from "../components/coach/CoachConversation";

export const CoachPage = () => {
  const token = useAuth().token;
  const analyzeMutation = useAnalyze();
  const existingAnalyze = useGetAnalyze(token);
  const analysis = analyzeMutation.isIdle
    ? existingAnalyze.data
    : analyzeMutation.data;
  const coachQuota = useGetCoachQuota(token);
  const availableLLMs = useLLMs(token);
  const aiCoach = availableLLMs.data ?? [];
  const availableModels = useMemo<LLMModelOption[]>(
    () =>
      aiCoach.flatMap((coach) =>
        coach.model.map((model) => ({
          id: `${coach.name}:${model}`,
          model,
          provider: coach.name,
        })),
      ),
    [aiCoach],
  );
  const [selectedModelId, setSelectedModelId] = useState("");
  const selectedModel: LLMModelOption | undefined = availableModels.find(
    (availableModel) => availableModel.id === selectedModelId,
  );

  useEffect(() => {
    if (!availableModels.some((model) => model.id === selectedModelId)) {
      setSelectedModelId(availableModels[0]?.id ?? "");
    }
  }, [availableModels, selectedModelId]);

  return (
    <div className="mx-auto">
      <header className="mb-8">
        <p className="mb-2 text-sm font-medium text-emerald-400">
          Coach personnel
        </p>
        <h1 className="text-3xl font-bold text-white">
          Analyse de tes habitudes
        </h1>
        <p className="mt-2 text-gray-400">
          Prends un moment pour faire le point sur ta progression.
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <CoachToolbar
          models={availableModels}
          selectedModel={selectedModel}
          onModelChange={(modelId) => {
            setSelectedModelId(modelId);
            analyzeMutation.reset();
          }}
          quota={coachQuota.data ?? null}
          disabled={availableLLMs.isLoading || analyzeMutation.isPending}
        />

        <CoachConversation
          analysis={analysis}
          isPending={analyzeMutation.isPending}
          errorMessage={
            analyzeMutation.isError ? analyzeMutation.error.message : null
          }
        />

        <div className="border-t border-gray-800 p-5 md:px-8">
          <Button
            type="button"
            onClick={() => {
              if (token && selectedModel)
                analyzeMutation.mutate({
                  token,
                  model: selectedModel.model,
                  provider: selectedModel.provider,
                });
            }}
            disabled={
              !token ||
              !selectedModel ||
              analyzeMutation.isPending ||
              (coachQuota.data?.remaining ?? 1) <= 0
            }
            size="lg"
            className="w-full sm:w-auto"
          >
            <FaChartLine aria-hidden="true" />
            {analyzeMutation.isPending
              ? "Analyse en cours…"
              : "Analyser mes habitudes"}
          </Button>
        </div>
      </div>
    </div>
  );
};
