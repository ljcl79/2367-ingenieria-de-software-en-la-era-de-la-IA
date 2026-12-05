import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email())
  .meta({ format: 'email', example: 'ada@example.com' });

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(100).meta({ example: 'Ada Lovelace' }),
  email: emailSchema,
  password: z.string().min(8).max(128).meta({ example: 's3cret-passw0rd' }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const userResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  createdAt: z.iso.datetime(),
});

export type UserResponse = z.infer<typeof userResponseSchema>;
