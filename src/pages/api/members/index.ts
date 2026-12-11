import { memberService } from "../../../lib/server/services/member.service.ts";
import {
  createMemberSchema,
  listMemberQuerySchema,
} from "../../../lib/schemas/member.schema.ts";
import type { APIRoute } from "astro";
import { validate } from "../../../lib/server/validation/validate.ts";

/**
 * 会員登録API
 */
export const POST: APIRoute = async ({ request }) => {
  // バリデーションチェック
  const body = validate(createMemberSchema, await request.json());

  const member = await memberService.create(body);

  return Response.json(member, { status: 201 });
};

/**
 * 会員リスト取得API
 */
/**
 * 会員リスト取得API
 */
export const GET: APIRoute = async ({ url }) => {
  const input = validate(
    listMemberQuerySchema,
    Object.fromEntries(url.searchParams),
  );

  const members = await memberService.list(input);

  return Response.json(members);
};
