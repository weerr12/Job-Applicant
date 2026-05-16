export const STATUSES = ['Applied', 'Interview', 'Passed', 'Rejected'] as const;

export type ApplicantStatus = (typeof STATUSES)[number];

export type ApplicantSortOrder = 'latest' | 'oldest';

export type Applicant = {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: string;
  status: ApplicantStatus;
  note: string;
  created_at: string;
  updated_at: string;
};

export type ApplicantFormValues = {
  name: string;
  phone: string;
  email: string;
  position: string;
  status: ApplicantStatus;
  note: string;
};

export const EMPTY_APPLICANT_FORM_VALUES: ApplicantFormValues = {
  name: '',
  phone: '',
  email: '',
  position: '',
  status: 'Applied',
  note: '',
};

export type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };
