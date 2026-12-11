import {
  type CreateMemberRequest,
  createMemberResponseSchema,
  type GetByIdRequest,
  memberListResponseSchema,
  memberResponseSchema,
  type UpdateMemberRequest,
} from "../../schemas/member.schema";
import { errorResponseSchema } from "../../schemas/error.schema.ts";
import { ApiError } from "../../../pages/api/errors/api-errors.ts";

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
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return memberListResponseSchema.parse(await response.json());
  },

  /**
   * 会員新規登録
   *
   * @param baseUrl URL
   * @param request リクエストボディ
   */
  async create(baseUrl: URL, request: CreateMemberRequest) {
    const apiUrl = new URL("/api/members", baseUrl);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return createMemberResponseSchema.parse(await response.json());
  },

  /**
   * 会員取得
   *
   * @param baseUrl
   * @param id
   */
  async get(baseUrl: URL, id: number) {
    const apiUrl = new URL(`/api/members/${id}`, baseUrl);

    const response = await fetch(apiUrl);

    if (!response.ok) {
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return memberResponseSchema.parse(await response.json());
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

    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return memberResponseSchema.parse(await response.json());
  },

  /**
   * 会員削除
   *
   * @param baseUrl
   * @param id
   */
  async delete(baseUrl: URL, id: number) {
    const apiUrl = new URL(`/api/members/${id}`, baseUrl);

    const response = await fetch(apiUrl, {
      method: "DELETE",
    });

    if(!response.ok) {
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return memberResponseSchema.parse(await response.json());
  }
};
