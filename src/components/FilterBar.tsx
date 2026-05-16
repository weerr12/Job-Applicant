import {
  STATUSES,
  type ApplicantSortOrder,
  type ApplicantStatus,
} from "../types/applicant";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type FilterBarProps = {
  sortOrder: ApplicantSortOrder;
  statusFilter: ApplicantStatus | "All";
  onSortChange: (value: ApplicantSortOrder) => void;
  onStatusChange: (value: ApplicantStatus | "All") => void;
};

export function FilterBar({
  sortOrder,
  statusFilter,
  onSortChange,
  onStatusChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-300 bg-white px-3 py-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <StatusFilterPill
          active={statusFilter === "All"}
          label="All"
          onClick={() => onStatusChange("All")}
        />
        {STATUSES.map((status) => (
          <StatusFilterPill
            active={statusFilter === status}
            key={status}
            label={status}
            status={status}
            onClick={() => onStatusChange(status)}
          />
        ))}
      </div>

      <div className="grid gap-1.5 sm:flex sm:items-center sm:gap-3 xl:self-auto">
        <span className="text-xs font-semibold text-neutral-700">Sort by:</span>
        <Select
          value={sortOrder}
          onValueChange={(value) => onSortChange(value as ApplicantSortOrder)}
        >
          <SelectTrigger className="h-9 w-full rounded-lg border-neutral-300 bg-[#fbf9fb] text-sm sm:w-[190px]">
            <SelectValue placeholder="Latest Created Date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">Latest Created Date</SelectItem>
            <SelectItem value="oldest">Oldest Created Date</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

type StatusFilterPillProps = {
  active: boolean;
  label: string;
  status?: ApplicantStatus;
  onClick: () => void;
};

const dotClasses: Record<ApplicantStatus, string> = {
  Applied: "bg-blue-500",
  Interview: "bg-orange-500",
  Passed: "bg-emerald-500",
  Rejected: "bg-red-500",
};

function StatusFilterPill({
  active,
  label,
  onClick,
  status,
}: StatusFilterPillProps) {
  return (
    <Button
      className={`h-8 shrink-0 rounded-full border px-3 text-xs font-semibold ${
        active
          ? "border-black bg-black text-white hover:bg-black"
          : "border-neutral-300 bg-white text-neutral-950 hover:bg-neutral-100"
      }`}
      type="button"
      variant={active ? "default" : "outline"}
      onClick={onClick}
    >
      {status ? (
        <span className={`h-2.5 w-2.5 rounded-full ${dotClasses[status]}`} />
      ) : null}
      {label}
    </Button>
  );
}
