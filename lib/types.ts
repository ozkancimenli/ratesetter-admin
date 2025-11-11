import { z } from "zod";

export const RateSchema = z.object({
  id: z.string().uuid().optional(),
  project: z.string().min(1, "Project is required"),
  role: z.string().min(1, "Role is required"),
  hourly: z.number().min(1, "Must be between 1 and 500").max(500, "Must be between 1 and 500"),
  updatedAt: z.string().optional(), // ISO
});

export type Rate = z.infer<typeof RateSchema>;

export interface RatesResponse {
  items: Rate[];
  page: number;
  limit: number;
  total: number;
}

export interface CreateRateInput {
  project: string;
  role: string;
  hourly: number;
}

export interface UpdateRateInput {
  hourly?: number;
  project?: string;
  role?: string;
}

