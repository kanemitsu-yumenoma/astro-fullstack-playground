import type { z } from "astro/zod";
import { throwValidationError } from "../errors/validation-error";

export function validate<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.output<T> {
  const result = schema.safeParse(input);

  if (!result.success) {
    throwValidationError(result.error.issues);
  }

  return result.data;
}
