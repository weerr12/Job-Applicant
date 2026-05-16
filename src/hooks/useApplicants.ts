import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  createApplicant,
  deleteApplicant,
  fetchApplicants,
  updateApplicant,
} from '../services/applicantApi';
import type {
  Applicant,
  ApplicantFormValues,
  ApplicantSortOrder,
  ApplicantStatus,
} from '../types/applicant';

const PAGE_SIZE = 6;

export function useApplicants() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<ApplicantStatus | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<ApplicantSortOrder>('latest');
  const [page, setPage] = useState<number>(1);

  const loadApplicants = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await fetchApplicants();
      setApplicants(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load applicants.';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadApplicants();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadApplicants]);

  const filteredApplicants = useMemo(() => {
    return applicants
      .filter(applicant => {
        const matchesName = applicant.name.toLowerCase().includes(searchTerm.toLowerCase().trim());
        const matchesStatus = statusFilter === 'All' || applicant.status === statusFilter;

        return matchesName && matchesStatus;
      })
      .sort((a, b) => {
        const aTime = new Date(a.created_at).getTime();
        const bTime = new Date(b.created_at).getTime();

        return sortOrder === 'latest' ? bTime - aTime : aTime - bTime;
      });
  }, [applicants, searchTerm, sortOrder, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredApplicants.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleApplicants = filteredApplicants.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSearchTermChange(value: string) {
    setSearchTerm(value);
    setPage(1);
  }

  function handleStatusFilterChange(value: ApplicantStatus | 'All') {
    setStatusFilter(value);
    setPage(1);
  }

  function handleSortOrderChange(value: ApplicantSortOrder) {
    setSortOrder(value);
    setPage(1);
  }

  async function handleCreateApplicant(values: ApplicantFormValues) {
    setIsSaving(true);

    try {
      const applicant = await createApplicant(values);
      setApplicants(current => [applicant, ...current]);
      toast.success('Applicant created successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to create applicant.';
      toast.error(message);
      throw new Error(message, { cause: err });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateApplicant(id: string, values: ApplicantFormValues) {
    setIsSaving(true);

    try {
      const applicant = await updateApplicant(id, values);
      setApplicants(current => current.map(item => (item.id === id ? applicant : item)));
      toast.success('Applicant updated successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update applicant.';
      toast.error(message);
      throw new Error(message, { cause: err });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteApplicant(id: string) {
    setIsSaving(true);

    try {
      await deleteApplicant(id);
      setApplicants(current => current.filter(applicant => applicant.id !== id));
      toast.success('Applicant deleted successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to delete applicant.';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  return {
    applicants,
    error,
    filteredApplicants,
    isLoading,
    isSaving,
    loadApplicants,
    page: currentPage,
    searchTerm,
    setPage,
    setSearchTerm: handleSearchTermChange,
    setSortOrder: handleSortOrderChange,
    setStatusFilter: handleStatusFilterChange,
    sortOrder,
    statusFilter,
    totalPages,
    visibleApplicants,
    createApplicant: handleCreateApplicant,
    updateApplicant: handleUpdateApplicant,
    deleteApplicant: handleDeleteApplicant,
  };
}
