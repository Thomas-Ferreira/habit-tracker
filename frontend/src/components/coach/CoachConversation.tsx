import { FaRobot } from "react-icons/fa";
import { Loading } from "../../common/loading";

type CoachConversationProps = {
  analysis: string | null | undefined;
  isPending: boolean;
  errorMessage?: string | null;
};
export const CoachConversation = (props: CoachConversationProps) => {
  const { analysis, isPending, errorMessage } = props;
  return (
    <div className="min-h-64 px-5 py-8 md:px-8">
      <div className="flex max-w-2xl items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-sm text-emerald-400">
          <FaRobot aria-hidden="true" />
        </div>
        <p className="rounded-2xl rounded-tl-sm bg-gray-800 px-4 py-3 text-sm leading-6 text-gray-200">
          Bonjour ! Je peux analyser tes habitudes et t’aider à faire le point
          sur tes progrès.
        </p>
      </div>
      {isPending && <Loading fullScreen={false} />}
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
      {errorMessage && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          L’analyse n’a pas pu être effectuée : {errorMessage}
        </p>
      )}
    </div>
  );
};
