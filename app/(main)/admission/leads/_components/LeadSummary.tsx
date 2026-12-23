import { useQuery } from "@tanstack/react-query";
import { leadSummaryQueryFn } from "@/lib/api";
import StatCard from "../../_components/StatCard";
import { formatShare } from "../../_components/format";

export default function LeadSummary({
  campus,
  isAdmin,
}: {
  campus: string;
  isAdmin: boolean;
}) {
  const { data, error } = useQuery({
    queryKey: ["admissions", "lead-summary", campus],
    queryFn: () => leadSummaryQueryFn(campus),
    staleTime: 60 * 1000,
  });

  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error.message}
      </p>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        label={isAdmin ? "To call" : "My calls"}
        value={data?.to_call}
        description={
          data?.overdue ? (
            <span className="font-semibold text-destructive">
              {data.overdue} overdue
            </span>
          ) : (
            "None overdue"
          )
        }
      />
      <StatCard
        label="Hot leads"
        value={data?.hot}
        description="150 points or more"
      />
      <StatCard
        label="Unassigned"
        value={data?.unassigned}
        description={
          data?.no_campus
            ? `${data.no_campus} with no campus chosen`
            : "No counsellor yet"
        }
      />
      <StatCard
        label="Leads"
        value={data?.total}
        description={
          data &&
          `${data.today} today, ${formatShare(data.started, data.total)} applied`
        }
      />
    </div>
  );
}
