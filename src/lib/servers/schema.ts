import { z } from 'zod';

const serverTypeValues = ['qbittorrent', 'transmission'] as const;

export const createServerSchema = z.object({
  name: z.string().trim().min(1, 'SERVER_NAME_REQUIRED').max(100),
  type: z.enum(serverTypeValues, { message: 'INVALID_SERVER_TYPE' }),
  host: z.string().trim().min(1, 'HOST_REQUIRED'),
  port: z.number().int().min(1).max(65535),
  username: z.string().trim().min(1, 'USERNAME_REQUIRED'),
  password: z.string().min(1, 'PASSWORD_REQUIRED'),
});

export const updateServerSchema = z.object({
  name: z.string().trim().min(1, 'SERVER_NAME_REQUIRED').max(100),
  type: z.enum(serverTypeValues, { message: 'INVALID_SERVER_TYPE' }),
  host: z.string().trim().min(1, 'HOST_REQUIRED'),
  port: z.number().int().min(1).max(65535),
  username: z.string().trim().min(1, 'USERNAME_REQUIRED'),
  password: z.string().optional(),
});
