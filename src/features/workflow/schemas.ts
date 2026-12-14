import { z } from "zod";
import { workflowActions } from "@/features/workflow/state-machine";

export const actionSchema = z.object({ complaintId: z.string().uuid(), expectedVersion: z.coerce.number().int().positive(), action: z.enum(workflowActions), payload: z.record(z.string(), z.unknown()).default({}) });
const localDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
export const createComplaintSchema = z.object({ category: z.enum(["WATER_SHORTAGE", "WATER_LEAKAGE"]), title: z.string().trim().min(1).max(240), description: z.string().trim().min(1).max(10000), location: z.string().trim().min(1).max(500), wardNumber: z.coerce.number().int().min(1).max(1000).optional().or(z.literal("")), householdsAffected: z.coerce.number().int().min(0).default(0), householdsKnown: z.boolean().default(false), severity: z.coerce.number().int().min(1).max(5).default(1), dueAt: z.string().regex(localDateTime, "Use a valid date and time").refine((value) => value === "" || !Number.isNaN(new Date(`${value}:00+05:30`).getTime()), "Use a valid date and time").optional().or(z.literal("")) });
export function complaintDueAtToUtc(value: string) { return value ? new Date(`${value}:00+05:30`).toISOString() : null; }
export const inspectionSchema = z.object({ inspectionDate: z.string().min(1), observations: z.string().trim().min(1).max(10000), correctiveAction: z.string().trim().min(1).max(10000), resolutionEvidence: z.string().trim().min(1).max(10000), submissionRemarks: z.string().trim().max(10000).optional() });
export const actionPayloadSchemas = {
  START_SCRUTINY: z.object({ remarks: z.string().trim().min(1).max(10000) }),
  FORWARD_TO_FIELD: z.object({ assigned_officer_id: z.string().uuid() }),
  SUBMIT_INSPECTION: z.object({ inspection_date: z.string().min(1), observations: z.string().trim().min(1).max(10000), corrective_action: z.string().trim().min(1).max(10000), resolution_evidence: z.string().trim().min(1).max(10000), submission_remarks: z.string().trim().max(10000).optional() }),
  RETURN_TO_SCRUTINY: z.object({ reason: z.string().trim().min(1).max(10000) }),
  APPROVE: z.object({ remarks: z.string().trim().min(1).max(10000) }),
  REJECT: z.object({ reason: z.string().trim().min(1).max(10000) }),
  RETURN_TO_FIELD: z.object({ reason: z.string().trim().min(1).max(10000) }),
} as const;
