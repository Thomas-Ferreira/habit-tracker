import { FaRobot } from "react-icons/fa";
import type { CoachQuota, LLMModelOption } from "../../types";
import { Select } from "../../common/select";

type CoachToolbarProps = {
  models: LLMModelOption[];
  selectedModel: LLMModelOption | undefined;
  onModelChange: (id: string) => void;
  quota: CoachQuota | null;
  disabled: boolean;
};

export const CoachToolbar = (props: CoachToolbarProps) => {
  const { models, selectedModel, onModelChange, quota, disabled } = props;

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-gray-800 px-5 py-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
        <FaRobot aria-hidden="true" />
      </div>
      <div>
        <h2 className="font-semibold text-white">
          {selectedModel?.model ?? "Aucun modèle disponible"}
        </h2>
        <p className="text-sm text-gray-500">{selectedModel?.provider ?? ""}</p>
      </div>
      {quota && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Quota quotidien : ${quota.remaining} analyse${quota.remaining === 1 ? "" : "s"} restante${quota.remaining === 1 ? "" : "s"} sur ${quota.limit}`}
          className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${
            quota.remaining > 0
              ? "border-emerald-400/20 bg-emerald-400/5"
              : "border-red-400/20 bg-red-400/5"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              quota.remaining > 0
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
              {quota.remaining}
              <span className="font-normal text-gray-400">
                {` / ${quota.limit} restantes`}
              </span>
            </span>
          </span>
        </div>
      )}
      <label className="ml-auto flex items-center gap-2 text-sm text-gray-400">
        <span className="sr-only">Choisir un modèle</span>
        {selectedModel && (
          <Select
            options={models}
            value={selectedModel.id}
            onChange={(value) => {
              onModelChange(value);
            }}
            getOptionValue={(model) => model.id}
            getOptionLabel={(model) => `${model.model} (${model.provider})`}
            disabled={disabled || models.length === 0}
          />
        )}
      </label>
    </div>
  );
};
