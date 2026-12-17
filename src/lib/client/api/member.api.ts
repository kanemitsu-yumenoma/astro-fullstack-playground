import {
  type CreateMemberRequest,
  createMemberResponseSchema,
  memberListResponseSchema,
  memberResponseSchema,
  type UpdateMemberRequest,
} from "../../schemas/member.schema";
import { apiClient } from "./api-client.ts";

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

    return apiClient.request(apiUrl, memberListResponseSchema);
  },

  /**
   * 会員新規登録
   *
   * @param baseUrl URL
   * @param request リクエストボディ
   */
  async create(baseUrl: URL, request: CreateMemberRequest) {
    const apiUrl = new URL("/api/members", baseUrl);

    return apiClient.request(apiUrl, createMemberResponseSchema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  },

  /**
   * 会員取得
   *
   * @param baseUrl
   * @param id
   */
  async get(baseUrl: URL, id: number) {
    const apiUrl = new URL(`/api/members/${id}`, baseUrl);

    return apiClient.request(apiUrl, memberResponseSchema);
  },

  /**
   * 会員更新
   *
   * @param baseUrl
   * @param id
   * @param request
   */
  async update(baseUrl: URL, id: number, request: UpdateMemberRequest) {
    const apiUrl = new URL(`/api/members/${id}`, baseUrl);

    return apiClient.request(apiUrl, memberResponseSchema, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  },

  /**
   * 会員削除
   *
   * @param baseUrl
   * @param id
   */
  async delete(baseUrl: URL, id: number) {
    const apiUrl = new URL(`/api/members/${id}`, baseUrl);

    return apiClient.request(apiUrl, memberResponseSchema, {
      method: "DELETE",
    });
  },
};
