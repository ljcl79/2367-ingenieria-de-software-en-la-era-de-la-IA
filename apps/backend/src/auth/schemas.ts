import { z } from 'zod';
import { emailSchema } from '../users/schemas.js';

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128).meta({ example: 's3cret-passw0rd' }),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const tokenResponseSchema = z.object({
  accessToken: z.string(),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int().meta({ description: 'Lifetime in seconds' }),
});

export type TokenResponse = z.infer<typeof tokenResponseSchema>;
