import { memberListResponseSchema } from "../../schemas/member.schema";

export const memberApi = {
  /**
   * 会員一覧取得
   */
  async list(
    baseUrl: URL,
    input: {
      query: string;
      page: string;
    },
  ) {
    const apiUrl = new URL("/api/members", baseUrl);

    apiUrl.searchParams.set("query", input.query);
    apiUrl.searchParams.set("page", input.page);

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error("会員情報の取得に失敗しました。");
    }

    return memberListResponseSchema.parse(await response.json());
  },
};
