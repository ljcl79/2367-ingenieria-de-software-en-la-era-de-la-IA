import type { users } from '../db/schema.js';
import type { UserResponse } from './schemas.js';

export type User = typeof users.$inferSelect;

export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}
