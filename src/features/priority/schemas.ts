import { z } from "zod";
export const priorityOverrideSchema = z.object({ complaintId: z.string().uuid(), expectedVersion: z.coerce.number().int().positive(), priorityLevel: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]), priorityScore: z.coerce.number().min(0).max(100), reason: z.string().trim().min(1).max(10000) });
export const priorityOverrideRemovalSchema = z.object({ complaintId: z.string().uuid(), expectedVersion: z.coerce.number().int().positive(), reason: z.string().trim().min(1).max(10000) });
