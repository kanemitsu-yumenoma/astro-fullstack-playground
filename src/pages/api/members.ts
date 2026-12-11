import { memberService } from "../../lib/server/services/member.service";
import {
  createMemberSchema,
  deleteMemberSchema,
  listMemberQuerySchema,
  updateMemberSchema,
} from "../../lib/schemas/member.schema";
import { throwValidationError } from "../../lib/server/errors/validation-error";

// TODO APIRouteの型エラーを直す
/**
 * 会員登録API
 */
export const POST = async ({ request }: { request: Request }) => {
  const input = await request.json();

  // バリデーションチェック
  const result = createMemberSchema.safeParse(input);
  if (!result.success) {
    throwValidationError(result.error.issues);
  }

  const member = await memberService.create(result.data);

  return new Response(JSON.stringify(member), {
    status: 201,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員リスト取得API
 */
export const GET = async ({ request }: { request: Request }) => {
  const url = new URL(request.url);

  // バリデーションチェック
  const result = listMemberQuerySchema.safeParse({
    q: url.searchParams.get("q") ?? undefined,
    page: url.searchParams.get("page") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
  });

  if (!result.success) {
    throwValidationError(result.error.issues);
  }

  const members = await memberService.list(result.data);

  return new Response(JSON.stringify(members), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員更新API
 */
export const PUT = async ({ request }: { request: Request }) => {
  const input = await request.json();

  // バリデーションチェック
  const result = updateMemberSchema.safeParse(input);
  if (!result.success) {
    throwValidationError(result.error.issues);
  }

  const member = await memberService.update(result.data);

  return new Response(JSON.stringify(member), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員削除API
 */
export const DELETE = async ({ request }: { request: Request }) => {
  const input = await request.json();

  // バリデーションチェック
  const result = deleteMemberSchema.safeParse(input);
  if (!result.success) {
    throwValidationError(result.error.issues);
  }

  const members = await memberService.delete(result.data.id);

  return new Response(JSON.stringify(members), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};
