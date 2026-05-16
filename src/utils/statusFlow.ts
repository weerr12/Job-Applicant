import type { ApplicantStatus } from '../types/applicant';

const statusOrder: Record<ApplicantStatus, number> = {
  Applied: 1,
  Interview: 2,
  Passed: 3,
  Rejected: 3,
};

export function canMoveStatus(currentStatus: ApplicantStatus, nextStatus: ApplicantStatus) {
  if (currentStatus === nextStatus) {
    return true;
  }

  if (currentStatus === 'Passed' || currentStatus === 'Rejected') {
    return false;
  }

  if (statusOrder[nextStatus] < statusOrder[currentStatus]) {
    return false;
  }

  if (currentStatus === 'Applied' && (nextStatus === 'Passed' || nextStatus === 'Rejected')) {
    return false;
  }

  return true;
}

export function getStatusFlowError(currentStatus: ApplicantStatus, nextStatus: ApplicantStatus) {
  if (canMoveStatus(currentStatus, nextStatus)) {
    return '';
  }

  if (currentStatus === 'Passed' || currentStatus === 'Rejected') {
    return 'Cannot change status after Passed or Rejected.';
  }

  if (currentStatus === 'Applied' && (nextStatus === 'Passed' || nextStatus === 'Rejected')) {
    return 'Applicant must be Interview before final status.';
  }

  return 'Cannot move status backward.';
}
