import { z } from 'zod';

export const userApiResponseSchema = z.object({
  email: z.string(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable()
});

export const commonAuthApiResponseSchema = z.object(
  {
    tokens: z.object({
      access: z.object({ token: z.string(), ttl: z.string() }),
      refresh: z.object({ token: z.string(), ttl: z.string() })
    }),
    user: userApiResponseSchema
  },
);

export type CommonAuthApiResponse = z.infer<typeof commonAuthApiResponseSchema>;
export type UserApiResponse = z.infer<typeof userApiResponseSchema>;
