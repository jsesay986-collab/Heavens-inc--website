import type { HTMLAttributes } from "react";
import { Check } from "lucide-react";

type Step = {
  id: string;
  label: string;
  status: "completed" | "current" | "pending";
};

type Props = HTMLAttributes<HTMLDivElement> & {
  steps: Step[];
};

export function ProgressSteps({ steps, className = "", ...props }: Props) {
  return (
    <div className={`w-full ${className}`} {...props}>
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => (
          <li key={step.id} className="flex items-center flex-1">
            <div className="flex items-center w-full">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-medium ${
                  step.status === "completed"
                    ? "bg-[#007E21] border-[#007E21] text-white"
                    : step.status === "current"
                    ? "border-[#1EA0EB] text-[#1EA0EB]"
                    : "border-gray-300 text-gray-400"
                }`}
              >
                {step.status === "completed" ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <div className="ml-3 min-w-0 flex-1">
                <p
                  className={`text-sm font-medium ${
                    step.status === "completed"
                      ? "text-[#007E21]"
                      : step.status === "current"
                      ? "text-[#1EA0EB]"
                      : "text-gray-400"
                  }`}
                >
                  {step.label}
                </p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-4 ${
                  step.status === "completed" ? "bg-[#007E21]" : "bg-gray-300"
                }`}
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
