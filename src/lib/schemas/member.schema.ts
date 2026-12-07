import { z } from "astro/zod";

export const createMemberSchema = z.object({
  name: z
    .string({
      error: "名前を入力してください",
    })
    .min(1, {
      error: "名前を入力してください",
    }),

  email: z.email({
    error: "メールアドレスを正しく入力してください",
  }),
});
