import { useEffect } from "react";
import { useAnalyze, useGetAnalyze } from "../../hooks/useAnalyze";
import { useAuth } from "../../hooks/useAuth";
import type { CoachQuota, LLMModelOption } from "../../types";
import { CoachConversation } from "./CoachConversation";
import { Button } from "../../common/button";
import { FaChartLine } from "react-icons/fa";

type AnalysisViewProps = {
  onBusyChange: (isBusy: boolean) => void;
  model: LLMModelOption | undefined;
  quota: CoachQuota | undefined;
};

export const AnalysisView = (props: AnalysisViewProps) => {
  const { onBusyChange, model, quota } = props;
  const token = useAuth().token;

  const analyzeMutation = useAnalyze();
  const existingAnalyze = useGetAnalyze(token);
  const analysis = analyzeMutation.isIdle
    ? existingAnalyze.data
    : analyzeMutation.data;

  useEffect(() => {
    onBusyChange(analyzeMutation.isPending);
  }, [analyzeMutation.isPending, onBusyChange]);

  return (
    <>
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
            if (token && model)
              analyzeMutation.mutate({
                token,
                model: model.model,
                provider: model.provider,
              });
          }}
          disabled={
            !token ||
            !model ||
            analyzeMutation.isPending ||
            (quota?.remaining ?? 1) <= 0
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
    </>
  );
};
