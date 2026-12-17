import type {APIRoute} from "astro";
import {memberIdParamSchema} from "../../../lib/schemas/member.schema.ts";
import {memberApi} from "../../../lib/client/api/member.api.ts";
import {ApiError} from "../../api/errors/api-errors.ts";

export const POST: APIRoute = async ({
  params,
  url,
  redirect,
}) => {
  // 1. パスパラメータの検証
  const result = memberIdParamSchema.safeParse({
    id: params.id
  });
  if(!result.success) {
    return  Response.json("会員IDが不正です。", {status: 400});
  }

  // 2. 削除APIを呼び出し
  try {
    const id = result.data.id;
    await memberApi.delete(url, id);

    return redirect("/members", 303);
  } catch(error) {
    if (error instanceof ApiError) {
      // TODO セッションにエラーを保持するように修正する
      const searchParams = new URLSearchParams({
        error: error.code,
      });

      return redirect(
        `/members?${searchParams.toString()}`,
        303
      );
    }

    throw error;
  }
}
