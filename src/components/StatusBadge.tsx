import type { ApplicantStatus } from '../types/applicant';
import { Badge } from './ui/badge';

const statusClasses: Record<ApplicantStatus, string> = {
  Applied: 'border-sky-200 bg-sky-50 text-sky-700',
  Interview: 'border-amber-200 bg-amber-50 text-amber-700',
  Passed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
};

type StatusBadgeProps = {
  status: ApplicantStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge className={statusClasses[status]} variant="outline">
      {status}
    </Badge>
  );
}
