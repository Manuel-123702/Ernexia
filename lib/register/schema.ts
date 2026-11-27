import { z } from 'zod';

/**
 * Registration contract shared by the client wizard and the /api/register route.
 *
 * The wizard validates one step at a time through `validateStep`; the API runs the
 * full `registrationSchema` before touching the database. Both read the same rules
 * so the client can never drift from the server.
 */

export const BUSINESS_TYPE_OPTIONS = [
  { value: 'product', label: 'Products', hint: 'Sells physical or digital goods' },
  { value: 'service', label: 'Services', hint: 'Delivers a professional service' },
  { value: 'both', label: 'Both', hint: 'Products and services' },
] as const;

export type BusinessType = (typeof BUSINESS_TYPE_OPTIONS)[number]['value'];

const digits = (value: string) => value.replace(/\D/g, '');

export const accountSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Enter your full name (at least 3 characters).')
    .max(80, 'Full name is too long.'),
  phone: z
    .string()
    .trim()
    .refine((value) => digits(value).length >= 9, 'Enter a valid phone number.')
    .refine((value) => digits(value).length <= 15, 'Phone number is too long.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be 72 characters or fewer.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
});

export const securitySlotSchema = z.object({
  questionId: z
    .number({ invalid_type_error: 'Choose a security question.' })
    .int()
    .min(1, 'Choose a security question.')
    .max(8, 'Choose a security question.'),
  answer: z
    .string()
    .trim()
    .min(2, 'Enter an answer you will remember.')
    .max(120, 'Answer is too long.'),
});

export const securitySchema = z.object({
  slots: z
    .array(securitySlotSchema)
    .length(3, 'Answer all three security questions.')
    .refine(
      (slots) => new Set(slots.map((slot) => slot.questionId)).size === slots.length,
      'Choose three different security questions.',
    ),
});

export const businessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your business name.')
    .max(100, 'Business name is too long.'),
  businessType: z.enum(['product', 'service', 'both'], {
    errorMap: () => ({ message: 'Select what your business offers.' }),
  }),
  categorySlug: z.string().trim().min(1, 'Select a sector for your business.'),
  description: z
    .string()
    .trim()
    .min(20, 'Describe your business in at least 20 characters.')
    .max(1200, 'Description must be 1200 characters or fewer.'),
  city: z.string().trim().min(1, 'Select the city your business operates in.'),
  locality: z.string().trim().max(80).optional().default(''),
  address: z.string().trim().max(160).optional().default(''),
  whatsappNumber: z
    .string()
    .trim()
    .refine((value) => digits(value).length >= 9, 'Enter the WhatsApp number customers should use.')
    .refine((value) => digits(value).length <= 15, 'WhatsApp number is too long.'),
});

export const registrationSchema = z.object({
  account: accountSchema,
  security: securitySchema,
  business: businessSchema,
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Accept the Terms of Service and Privacy Policy to continue.' }),
  }),
});

export type RegistrationPayload = z.infer<typeof registrationSchema>;

export interface RegistrationDraft {
  account: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  security: {
    slots: { questionId: number; answer: string }[];
  };
  business: {
    name: string;
    businessType: BusinessType;
    categorySlug: string;
    description: string;
    city: string;
    locality?: string;
    address?: string;
    whatsappNumber: string;
  };
  termsAccepted: boolean;
}

export type ValidationErrors = Record<string, string>;

/**
 * Map a Zod error onto the flat key namespace used by the wizard's fields,
 * e.g. `business.name`, `security.slots.1.answer`, `termsAccepted`.
 */
function flatten(error: z.ZodError): ValidationErrors {
  const result: ValidationErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

/** Validate only the fields visible on a given wizard step. */
export function validateStep(step: number, draft: RegistrationDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (step === 0) {
    Object.assign(errors, flatten(accountSchema.safeParse(draft.account).error ?? emptyError()));
  }

  if (step === 1) {
    Object.assign(errors, flatten(securitySchema.safeParse(draft.security).error ?? emptyError()));
  }

  if (step === 2) {
    Object.assign(errors, flatten(businessSchema.safeParse(draft.business).error ?? emptyError()));
  }

  if (step === 3) {
    const parsed = registrationSchema.safeParse({
      account: draft.account,
      security: draft.security,
      business: draft.business,
      termsAccepted: draft.termsAccepted,
    });
    if (!parsed.success) {
      for (const [key, message] of Object.entries(flatten(parsed.error))) {
        // Surface only the terms error on the final step; earlier steps have
        // already been validated and their messages would be confusing here.
        if (key === 'termsAccepted') errors[key] = message;
      }
      if (Object.keys(errors).length === 0) {
        errors.form = 'Complete the earlier steps before submitting.';
      }
    }
  }

  return errors;
}

/** Helper so a successful parse can be treated uniformly. */
function emptyError(): z.ZodError {
  return new z.ZodError([]);
}
