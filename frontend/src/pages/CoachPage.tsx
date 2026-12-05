import { FaChartLine, FaRobot } from "react-icons/fa";
import { useEffect, useState } from "react";
import { Loading } from "../common/loading";
import { useAuth } from "../hooks/useAuth";
import {
  useAnalyze,
  useGetAnalyze,
  useGetCoachQuota,
} from "../hooks/useAnalyze";
import type { AiCoach } from "../types";
import { useLLMs } from "../hooks/useLLMs";

export const CoachPage = () => {
  const token = useAuth().token;
  const analyzeMutation = useAnalyze();
  const existingAnalyze = useGetAnalyze(token);
  const analysis = analyzeMutation.isIdle
    ? existingAnalyze.data
    : analyzeMutation.data;
  const coachQuota = useGetCoachQuota(token);
  const availableLLMs = useLLMs(token);
  const aiCoach: AiCoach[] = availableLLMs.data ?? [];
  const availableModels = aiCoach.flatMap((coach) =>
    coach.model.map((model) => ({
      id: `${coach.name}:${model}`,
      model,
      provider: coach.name,
    })),
  );
  const [selectedModelId, setSelectedModelId] = useState("");
  const selectedModel = availableModels.find(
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
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-800 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
            <FaRobot aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-white">
              {selectedModel?.model ?? "Aucun modèle disponible"}
            </h2>
            <p className="text-sm text-gray-500">
              {selectedModel?.provider ?? ""}
            </p>
          </div>
          {coachQuota.data && (
            <div
              role="status"
              aria-live="polite"
              aria-label={`Quota quotidien : ${coachQuota.data.remaining} analyse${coachQuota.data.remaining === 1 ? "" : "s"} restante${coachQuota.data.remaining === 1 ? "" : "s"} sur ${coachQuota.data.limit}`}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${
                coachQuota.data.remaining > 0
                  ? "border-emerald-400/20 bg-emerald-400/5"
                  : "border-red-400/20 bg-red-400/5"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  coachQuota.data.remaining > 0
                    ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]"
                    : "bg-red-400"
                }`}
                aria-hidden="true"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  Quota quotidien
                </span>
                <span className="text-sm font-semibold text-white">
                  {coachQuota.data.remaining}
                  <span className="font-normal text-gray-400">
                    {` / ${coachQuota.data.limit} restantes`}
                  </span>
                </span>
              </span>
            </div>
          )}
          <label className="ml-auto flex items-center gap-2 text-sm text-gray-400">
            <span className="sr-only">Choisir un modèle</span>
            <select
              value={selectedModelId}
              onChange={(event) => {
                setSelectedModelId(event.target.value);
                analyzeMutation.reset();
              }}
              disabled={analyzeMutation.isPending || availableModels.length === 0}
              className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 outline-none focus:border-emerald-400"
            >
              {availableModels.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.model} ({model.provider})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="min-h-64 px-5 py-8 md:px-8">
          <div className="flex max-w-2xl items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-sm text-emerald-400">
              <FaRobot aria-hidden="true" />
            </div>
            <p className="rounded-2xl rounded-tl-sm bg-gray-800 px-4 py-3 text-sm leading-6 text-gray-200">
              Bonjour ! Je peux analyser tes habitudes et t’aider à faire le
              point sur tes progrès.
            </p>
          </div>
          {analyzeMutation.isPending && <Loading fullScreen={false} />}
          {analysis && (
            <div className="mt-6 flex max-w-2xl items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-sm text-emerald-400">
                <FaRobot aria-hidden="true" />
              </div>
              <p className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-gray-800 px-4 py-3 text-sm leading-6 text-gray-200">
                {analysis}
              </p>
            </div>
          )}
          {analyzeMutation.isError && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              L’analyse n’a pas pu être effectuée :{" "}
              {analyzeMutation.error.message}
            </p>
          )}
        </div>

        <div className="border-t border-gray-800 p-5 md:px-8">
          <button
            type="button"
            onClick={() => {
              if (token && selectedModel)
                analyzeMutation.mutate({
                  token,
                  model: selectedModel.model,
                  provider: selectedModel.provider,
                }); //TEMPORARY
            }}
            disabled={
              !token ||
              !selectedModel ||
              analyzeMutation.isPending ||
              (coachQuota.data?.remaining ?? 1) <= 0
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-gray-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <FaChartLine aria-hidden="true" />
            {analyzeMutation.isPending
              ? "Analyse en cours…"
              : "Analyser mes habitudes"}
          </button>
        </div>
      </div>
    </div>
  );
};
