import type { APIRoute } from "astro";
import {
  memberIdParamSchema,
  updateMemberSchema,
} from "../../../lib/schemas/member.schema.ts";
import { memberService } from "../../../lib/server/services/member.service.ts";
import { validate } from "../../../lib/server/validation/validate.ts";

/**
 * 会員取得API
 */
export const GET: APIRoute = async ({ params }) => {
  // バリデーションチェック
  const { id } = validate(memberIdParamSchema, params);

  const member = await memberService.findById(id);

  return Response.json(member);
};

/**
 * 会員更新API
 */
export const PUT: APIRoute = async ({ params, request }) => {
  // バリデーションチェック
  const { id } = validate(memberIdParamSchema, params);
  const body = validate(updateMemberSchema, await request.json());

  const member = await memberService.update({
    id,
    ...body,
  });

  return Response.json(member);
};

/**
 * 会員削除API
 */
export const DELETE: APIRoute = async ({ params }) => {
  // バリデーションチェック
  const { id } = validate(memberIdParamSchema, params);

  const member = await memberService.delete(id);

  return Response.json(member);
};
