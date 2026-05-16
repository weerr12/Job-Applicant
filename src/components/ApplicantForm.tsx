import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  EMPTY_APPLICANT_FORM_VALUES,
  STATUSES,
  type Applicant,
  type ApplicantFormValues,
} from '../types/applicant';
import { getStatusFlowError } from '../utils/statusFlow';
import { applicantSchema } from '../utils/validation';
import { Button } from './ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Textarea } from './ui/textarea';

type ApplicantFormProps = {
  editingApplicant: Applicant | null;
  isSaving: boolean;
  onCancelEdit: () => void;
  onCreate: (values: ApplicantFormValues) => Promise<void>;
  onUpdate: (id: string, values: ApplicantFormValues) => Promise<void>;
};

export function ApplicantForm({
  editingApplicant,
  isSaving,
  onCancelEdit,
  onCreate,
  onUpdate,
}: ApplicantFormProps) {
  const isEditing = Boolean(editingApplicant);
  const form = useForm<ApplicantFormValues>({
    resolver: zodResolver(applicantSchema),
    defaultValues: editingApplicant
      ? {
          name: editingApplicant.name,
          phone: editingApplicant.phone,
          email: editingApplicant.email,
          position: editingApplicant.position,
          status: editingApplicant.status,
          note: editingApplicant.note,
        }
      : EMPTY_APPLICANT_FORM_VALUES,
  });

  async function onSubmit(values: ApplicantFormValues) {
    if (editingApplicant) {
      const statusError = getStatusFlowError(editingApplicant.status, values.status);

      if (statusError) {
        form.setError('status', { message: statusError, type: 'validate' });
        return;
      }
    }

    try {
      if (editingApplicant) {
        await onUpdate(editingApplicant.id, values);
      } else {
        await onCreate(values);
        form.reset(EMPTY_APPLICANT_FORM_VALUES);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save applicant.';

      if (message.toLowerCase().includes('email')) {
        form.setError('email', { message, type: 'server' });
        return;
      }

      if (message.toLowerCase().includes('phone')) {
        form.setError('phone', { message, type: 'server' });
        return;
      }

      form.setError('root', { message, type: 'server' });
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Position</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STATUSES.map(status => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="note"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Note</FormLabel>
                <FormControl>
                  <Textarea {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {form.formState.errors.root?.message ? (
          <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {form.formState.errors.root.message}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button className="sm:hidden" type="button" variant="outline" onClick={onCancelEdit}>
            Cancel
          </Button>
          <Button className="w-full sm:w-auto" disabled={isSaving} type="submit">
            {isSaving ? 'Saving...' : isEditing ? 'Save changes' : 'Create applicant'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
