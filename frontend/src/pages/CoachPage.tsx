import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useGetCoachQuota } from "../hooks/useAnalyze";
import type { LLMModelOption } from "../types";
import { useLLMs } from "../hooks/useLLMs";
import { CoachToolbar } from "../components/coach/CoachToolbar";
import { AnalysisView } from "../components/coach/AnalysisView";
import { WeeklyView } from "../components/coach/WeeklyView";
import { Button } from "../common/button";

type CoachMode = "analysis" | "weekly";

export const CoachPage = () => {
  const token = useAuth().token;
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
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<CoachMode>("analysis");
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

      <div>
        <Button
          type="button"
          size="md"
          onClick={() => setMode("analysis")}
          variant={mode === "analysis" ? "primary" : "secondary"}
        >
          daily analysis
        </Button>
        <Button
          type="button"
          size="md"
          onClick={() => setMode("weekly")}
          variant={mode === "weekly" ? "primary" : "secondary"}
        >
          weekly analysis
        </Button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <CoachToolbar
          models={availableModels}
          selectedModel={selectedModel}
          onModelChange={(modelId) => setSelectedModelId(modelId)}
          quota={coachQuota.data ?? null}
          disabled={availableLLMs.isLoading || busy}
        />

        {mode === "analysis" && (
          <AnalysisView
            onBusyChange={setBusy}
            model={selectedModel}
            quota={coachQuota.data ?? undefined}
          />
        )}
        {mode === "weekly" && (
          <WeeklyView
            onBusyChange={setBusy}
            model={selectedModel}
            quota={coachQuota.data ?? undefined}
          />
        )}
      </div>
    </div>
  );
};
