import { STATUSES, type ApiResponse, type Applicant, type ApplicantFormValues } from '../types/applicant';

const API_URL = import.meta.env.VITE_GAS_API_URL as string | undefined;

function getApiUrl() {
  if (!API_URL) {
    throw new Error('Missing VITE_GAS_API_URL. Add it to .env.local or your deploy environment.');
  }

  return API_URL;
}

async function request<T>(body?: unknown) {
  let response: Response;

  try {
    response = await fetch(getApiUrl(), {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'text/plain;charset=utf-8' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error('Unable to connect to the applicant API.', { cause: error });
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  let result: ApiResponse<T>;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch (error) {
    throw new Error('Applicant API returned an invalid JSON response.', { cause: error });
  }

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

export function fetchApplicants() {
  return request<unknown[]>().then(data => data.map(normalizeApplicant));
}

export function createApplicant(payload: ApplicantFormValues) {
  return request<unknown>({
    action: 'create',
    payload,
  }).then(normalizeApplicant);
}

export function updateApplicant(id: string, payload: ApplicantFormValues) {
  return request<unknown>({
    action: 'update',
    id,
    payload,
  }).then(normalizeApplicant);
}

export function deleteApplicant(id: string) {
  return request<{ id: string }>({
    action: 'delete',
    id,
  });
}

function normalizeApplicant(value: unknown): Applicant {
  if (!value || typeof value !== 'object') {
    throw new Error('Applicant API returned an invalid applicant record.');
  }

  const record = value as Record<string, unknown>;
  const id = String(record.id || '');
  const status = String(record.status || 'Applied');

  if (!id) {
    throw new Error('Applicant API returned a record without an id.');
  }

  if (!STATUSES.includes(status as Applicant['status'])) {
    throw new Error(`Applicant API returned an invalid status: ${status}`);
  }

  return {
    id,
    name: String(record.name || ''),
    phone: String(record.phone || ''),
    email: String(record.email || ''),
    position: String(record.position || ''),
    status: status as Applicant['status'],
    note: String(record.note || ''),
    created_at: String(record.created_at || ''),
    updated_at: String(record.updated_at || ''),
  };
}
