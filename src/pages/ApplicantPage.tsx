import { useState } from 'react';
import { Search } from 'lucide-react';
import { ApplicantForm } from '../components/ApplicantForm';
import { ApplicantTable } from '../components/ApplicantTable';
import { FilterBar } from '../components/FilterBar';
import { Pagination } from '../components/Pagination';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { useApplicants } from '../hooks/useApplicants';
import type { Applicant } from '../types/applicant';

export function ApplicantPage() {
  const [editingApplicant, setEditingApplicant] = useState<Applicant | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const {
    applicants,
    createApplicant,
    deleteApplicant,
    error,
    filteredApplicants,
    isLoading,
    isSaving,
    page,
    searchTerm,
    setPage,
    setSearchTerm,
    setSortOrder,
    setStatusFilter,
    sortOrder,
    statusFilter,
    totalPages,
    updateApplicant,
    visibleApplicants,
  } = useApplicants();

  async function handleDelete(id: string) {
    await deleteApplicant(id);
  }

  function openCreateForm() {
    setEditingApplicant(null);
    setIsFormOpen(true);
  }

  function openEditForm(applicant: Applicant) {
    setEditingApplicant(applicant);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingApplicant(null);
  }

  function handleFormOpenChange(open: boolean) {
    setIsFormOpen(open);

    if (!open) {
      setEditingApplicant(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf8fb] px-3 py-4 text-neutral-950 sm:px-4 md:px-6">
      <section className="mx-auto max-w-7xl">
        <header className="mb-5 rounded-lg border border-neutral-300 bg-white px-4 py-4 md:px-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h1 className="text-balance text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">
                Job Applicant Management System
              </h1>
              <p className="mt-1 text-sm text-neutral-600">Manage applicants from Google Sheets.</p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:w-auto sm:min-w-[240px]">
              <Metric label="Total" value={applicants.length} />
              <Metric label="Showing" value={filteredApplicants.length} />
            </div>
          </div>
        </header>

        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              className="h-10 rounded-lg border-neutral-300 bg-white pl-9 text-sm shadow-none"
              placeholder="Search by applicant name..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
          </div>
          <Button className="h-10 w-full rounded-lg bg-black px-4 text-sm font-semibold text-white hover:bg-black/90 sm:w-auto" onClick={openCreateForm}>
            Create Applicant
          </Button>
        </div>

        <div className="space-y-4">
          <FilterBar
            sortOrder={sortOrder}
            statusFilter={statusFilter}
            onSortChange={setSortOrder}
            onStatusChange={setStatusFilter}
          />

          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          ) : null}

          {isLoading ? (
            <div className="rounded-lg border border-neutral-300 bg-white px-4 py-12 text-center text-sm font-medium text-neutral-500">
              Loading applicants...
            </div>
          ) : (
            <>
              <ApplicantTable
                applicants={visibleApplicants}
                isSaving={isSaving}
                onDelete={handleDelete}
                onEdit={openEditForm}
              />
              <Pagination
                page={page}
                totalItems={filteredApplicants.length}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>

      <Dialog open={isFormOpen} onOpenChange={handleFormOpenChange}>
        <DialogContent className="max-h-[92dvh] max-w-[calc(100vw-1.5rem)] overflow-y-auto sm:max-w-2xl lg:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingApplicant ? 'Edit applicant' : 'Create applicant'}</DialogTitle>
            <DialogDescription>
              Required fields are validated in the browser and again in Google Apps Script.
            </DialogDescription>
          </DialogHeader>
          <ApplicantForm
            editingApplicant={editingApplicant}
            isSaving={isSaving}
            key={editingApplicant?.id ?? 'create'}
            onCancelEdit={closeForm}
            onCreate={async values => {
              await createApplicant(values);
              closeForm();
            }}
            onUpdate={async (id, values) => {
              await updateApplicant(id, values);
              closeForm();
            }}
          />
        </DialogContent>
      </Dialog>
    </main>
  );
}

type MetricProps = {
  label: string;
  value: number;
};

function Metric({ label, value }: MetricProps) {
  return (
    <div className="min-w-0 rounded-lg border border-neutral-300 bg-[#fbf8fb] px-3 py-2 sm:px-4">
      <p className="text-xs font-semibold text-neutral-600">{label}</p>
      <p className="text-xl font-semibold">{value.toLocaleString()}</p>
    </div>
  );
}
