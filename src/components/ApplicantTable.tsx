import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import type { Applicant } from '../types/applicant';
import { formatDate } from '../utils/formatDate';
import { StatusBadge } from './StatusBadge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';

type ApplicantTableProps = {
  applicants: Applicant[];
  isSaving: boolean;
  onDelete: (id: string) => Promise<void>;
  onEdit: (applicant: Applicant) => void;
};

export function ApplicantTable({ applicants, isSaving, onDelete, onEdit }: ApplicantTableProps) {
  if (applicants.length === 0) {
    return (
      <div className="px-4 py-12 text-center md:px-6">
        <h3 className="text-base font-semibold text-slate-950">No applicants found</h3>
        <p className="mt-1 text-sm text-slate-500">Create a new applicant or adjust your filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-300 bg-white">
      <div className="hidden overflow-x-auto lg:block">
        <Table>
          <TableHeader className="bg-[#f4f2f4]">
            <TableRow className="border-neutral-300 hover:bg-[#f4f2f4]">
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">NAME</TableHead>
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">EMAIL</TableHead>
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">POSITION</TableHead>
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">STATUS</TableHead>
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">NOTE</TableHead>
              <TableHead className="h-12 px-4 text-xs font-bold tracking-[0.08em] text-neutral-600">CREATED AT</TableHead>
              <TableHead className="h-12 px-4 text-right text-xs font-bold tracking-[0.08em] text-neutral-600">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white">
            {applicants.map(applicant => (
              <TableRow className="h-16 border-neutral-300 align-middle hover:bg-neutral-50/70" key={applicant.id}>
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <AvatarInitials name={applicant.name} />
                    <span className="max-w-[150px] text-sm font-medium leading-tight text-neutral-950">{applicant.name}</span>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-neutral-950">{applicant.email}</TableCell>
                <TableCell className="px-4 py-3 text-sm leading-tight text-neutral-950">{applicant.position}</TableCell>
                <TableCell className="px-4 py-3">
                  <StatusBadge status={applicant.status} />
                </TableCell>
                <TableCell className="max-w-[220px] px-4 py-3 text-xs text-neutral-700">
                  <span className="line-clamp-1">{applicant.note || '-'}</span>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm leading-tight text-neutral-950">{formatDate(applicant.created_at)}</TableCell>
                <TableCell className="px-4 py-3 text-right">
                  <RowActions
                    applicantName={applicant.name}
                    disabled={isSaving}
                    onDelete={() => onDelete(applicant.id)}
                    onEdit={() => onEdit(applicant)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="divide-y divide-neutral-300 lg:hidden">
        {applicants.map(applicant => (
          <article className="space-y-4 px-4 py-4" key={applicant.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <AvatarInitials name={applicant.name} />
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-slate-950">{applicant.name}</h3>
                  <p className="text-sm text-slate-500">{applicant.position}</p>
                </div>
              </div>
              <div className="shrink-0">
                <StatusBadge status={applicant.status} />
              </div>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <Info label="Email" value={applicant.email} />
              <Info label="Phone" value={applicant.phone} />
              <Info label="Created" value={formatDate(applicant.created_at)} />
              <Info label="Note" value={applicant.note || '-'} />
            </dl>
            <div className="flex justify-end">
              <RowActions
                applicantName={applicant.name}
                disabled={isSaving}
                onDelete={() => onDelete(applicant.id)}
                onEdit={() => onEdit(applicant)}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

type RowActionsProps = {
  applicantName: string;
  disabled: boolean;
  onDelete: () => Promise<void>;
  onEdit: () => void;
};

function RowActions({ applicantName, disabled, onDelete, onEdit }: RowActionsProps) {
  return (
    <AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-label={`Open actions for ${applicantName}`} disabled={disabled} size="icon" type="button" variant="ghost">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>
            <Pencil className="h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-rose-700 focus:bg-rose-50 focus:text-rose-700"
            onSelect={event => event.preventDefault()}
          >
            <AlertDialogTriggerContent />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete applicant?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete {applicantName} from Google Sheets. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-rose-600 text-white hover:bg-rose-700"
            onClick={() => {
              void onDelete();
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AlertDialogTriggerContent() {
  return (
    <AlertDialogTrigger asChild>
      <button className="flex w-full items-center gap-2 text-left" type="button">
        <Trash2 className="h-4 w-4" />
        Delete
      </button>
    </AlertDialogTrigger>
  );
}

type InfoProps = {
  label: string;
  value: string;
};

function Info({ label, value }: InfoProps) {
  return (
    <div className="grid min-w-0 grid-cols-[72px_1fr] gap-2">
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="min-w-0 break-words text-slate-700">{value}</dd>
    </div>
  );
}

function AvatarInitials({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');
  const palette = ['bg-blue-100 text-blue-950', 'bg-neutral-200 text-neutral-700', 'bg-amber-100 text-amber-950', 'bg-red-100 text-red-700'];
  const color = palette[name.length % palette.length];

  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${color}`}>
      {initials || 'AP'}
    </span>
  );
}
