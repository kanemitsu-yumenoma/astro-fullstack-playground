import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { createMemberSchema } from "../lib/schemas/member.schema";
import { BadRequestError } from "../lib/server/errors/app-error";
import { memberService } from "../lib/server/services/member.service";

// Actions が空欄を null に変換するため、既存の入力検証に合わせて空文字に戻す。
const emptyToString = (value: unknown) => value ?? "";

export const server = {
  createMember: defineAction({
    accept: "form",
    input: createMemberSchema.extend({
      name: z.preprocess(emptyToString, createMemberSchema.shape.name),
      email: z.preprocess(emptyToString, createMemberSchema.shape.email),
    }),
    handler: async (input) => {
      try {
        const member = await memberService.create(input);
        return { id: member.id };
      } catch (error) {
        if (error instanceof BadRequestError) {
          throw new ActionError({ code: "BAD_REQUEST", message: error.message });
        }
        throw error;
      }
    },
  }),
};
