import { AlertCircle, BriefcaseBusiness, UserRoundSearch } from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";

type Props = {
  title: string;
  message: string;
  status: "empty" | "unconfigured" | "error";
  action?: React.ReactNode;
};

export function PublicDataState({ title, message, status, action }: Props) {
  const Icon = status === "error" ? AlertCircle : status === "empty" ? BriefcaseBusiness : UserRoundSearch;

  return (
    <Card variant="glass" className="rounded-2xl border border-white bg-white/80 shadow-lg">
      <CardBody className="grid justify-items-center gap-4 p-8 text-center sm:p-12">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1EA0EB]/10 text-[#1EA0EB]">
          <Icon aria-hidden="true" className="h-7 w-7" />
        </span>
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold text-black">{title}</h2>
          <p className="mt-3 text-base leading-7 text-black/75">{message}</p>
        </div>
        {action}
      </CardBody>
    </Card>
  );
}
