import { z } from 'zod';


export const userSchema = z.object({
  email: z.string(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable()
});

export type UserInfo = z.infer<typeof userSchema>;

export const broadcastMessageSchema = z.discriminatedUnion('success', [
  z.object({ success: z.literal(false) }),
  z.object({ success: z.literal(true), userInfo: userSchema })
]);

export type BroadcastMessageSchema = z.infer<typeof broadcastMessageSchema>;

export const broadcastChannelName = 'auth_channel';
