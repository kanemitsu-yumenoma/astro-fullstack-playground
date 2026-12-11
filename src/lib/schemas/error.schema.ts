import { z } from "astro/zod";

/**
 * API共通エラーレスポンス
 */
export const errorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
