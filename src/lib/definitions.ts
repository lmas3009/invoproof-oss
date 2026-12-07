import { z } from 'zod'

export const SignupSchema = z.object({
  full_name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).trim(),
  username: z
    .string()
    .min(3, { message: 'Username must be at least 3 characters.' })
    .max(30, { message: 'Username must be at most 30 characters.' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Username can only contain lowercase letters, numbers, and hyphens.',
    })
    .trim(),
  email: z.string().email({ message: 'Please enter a valid email address.' }).trim(),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
})

export const LoginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }).trim(),
  password: z.string().min(1, { message: 'Password is required.' }),
})

export type FormState =
  | {
      errors?: Record<string, string[]>
      message?: string
      success?: boolean
      email?: string
    }
  | undefined
