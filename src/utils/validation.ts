import { z } from 'zod';

export const applicantSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone is required.')
    .regex(/^[0-9]+$/, 'Phone must contain only numbers.'),
  email: z.string().trim().min(1, 'Email is required.').email('Invalid email format.'),
  position: z.string().trim().min(1, 'Position is required.'),
  status: z.enum(['Applied', 'Interview', 'Passed', 'Rejected']),
  note: z.string().trim(),
});
