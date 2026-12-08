import { BadRequestError } from "./app-error.ts";
import type { z } from "astro/zod";

export function throwValidationError(issues: z.core.$ZodIssue[]): never {
  const errors = issues.reduce<Record<string, string[]>>((acc, issue) => {
    const field = String(issue.path[0] ?? "_root");

    acc[field] ??= [];
    acc[field].push(issue.message);

    return acc;
  }, {});

  throw new BadRequestError("入力内容が正しくありません。", errors);
}
