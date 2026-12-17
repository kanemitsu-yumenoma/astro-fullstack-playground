import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { memberFormSchema, memberIdParamSchema } from "../lib/schemas/member.schema";
import { BadRequestError, NotFoundError } from "../lib/server/errors/app-error";
import { memberService } from "../lib/server/services/member.service";

// Actions が空欄を null に変換するため、既存の入力検証に合わせて空文字に戻す。
const emptyToString = (value: unknown) => value ?? "";
const memberInput = memberFormSchema.extend({
  name: z.preprocess(emptyToString, memberFormSchema.shape.name),
  email: z.preprocess(emptyToString, memberFormSchema.shape.email),
});

function throwActionError(error: unknown): never {
  if (error instanceof BadRequestError) {
    throw new ActionError({ code: "BAD_REQUEST", message: error.message });
  }
  if (error instanceof NotFoundError) {
    throw new ActionError({ code: "NOT_FOUND", message: error.message });
  }
  throw error;
}

export const server = {
  createMember: defineAction({
    accept: "form",
    input: memberInput,
    handler: async (input) => {
      try {
        const member = await memberService.create(input);
        return { id: member.id };
      } catch (error) {
        throwActionError(error);
      }
    },
  }),
  updateMember: defineAction({
    accept: "form",
    input: memberInput,
    handler: async (input, context) => {
      // 編集ページのURLから対象を決める。
      const params = memberIdParamSchema.safeParse(context.params);
      if (!params.success) {
        throw new ActionError({ code: "BAD_REQUEST", message: "不正な会員IDです。" });
      }
      try {
        const member = await memberService.update({ ...input, id: params.data.id });
        return { id: member.id };
      } catch (error) {
        throwActionError(error);
      }
    },
  }),
  deleteMember: defineAction({
    accept: "form",
    input: memberIdParamSchema,
    handler: async ({ id }) => {
      try {
        await memberService.delete(id);
        return { id };
      } catch (error) {
        throwActionError(error);
      }
    },
  }),
};
