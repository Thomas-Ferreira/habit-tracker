import { useEffect } from "react";
import { useGetWeekly, useWeekly } from "../../hooks/useAnalyze";
import { useAuth } from "../../hooks/useAuth";
import type { CoachQuota, LLMModelOption } from "../../types";
import { CoachConversation } from "./CoachConversation";
import { Button } from "../../common/button";
import { FaChartLine } from "react-icons/fa";

type WeeklyViewProps = {
  onBusyChange: (isBusy: boolean) => void;
  model: LLMModelOption | undefined;
  quota: CoachQuota | undefined;
};

export const WeeklyView = (props: WeeklyViewProps) => {
  const { onBusyChange, model, quota } = props;
  const token = useAuth().token;

  const weeklyMutation = useWeekly();
  const existingWeekly = useGetWeekly(token);
  const weekly = weeklyMutation.isIdle
    ? existingWeekly.data
    : weeklyMutation.data;

  useEffect(() => {
    onBusyChange(weeklyMutation.isPending);
  }, [weeklyMutation.isPending, onBusyChange]);

  return (
    <>
      <CoachConversation
        analysis={weekly}
        isPending={weeklyMutation.isPending}
        errorMessage={
          weeklyMutation.isError ? weeklyMutation.error.message : null
        }
      />

      <div className="border-t border-gray-800 p-5 md:px-8">
        <Button
          type="button"
          onClick={() => {
            if (token && model)
              weeklyMutation.mutate({
                token,
                model: model.model,
                provider: model.provider,
              });
          }}
          disabled={
            !token ||
            !model ||
            weeklyMutation.isPending ||
            (quota?.remaining ?? 1) <= 0
          }
          size="lg"
          className="w-full sm:w-auto"
        >
          <FaChartLine aria-hidden="true" />
          {weeklyMutation.isPending
            ? "Analyse en cours…"
            : "Analyser mes habitudes"}
        </Button>
      </div>
    </>
  );
};
