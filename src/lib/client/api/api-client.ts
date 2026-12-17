import type { z } from "astro/zod";
import { errorResponseSchema } from "../../schemas/error.schema";
import { ApiError } from "../errors/api-errors";

export const apiClient = {
  /**
   * APIリクエスト
   *
   * @param url リクエスト先URL
   * @param schema レスポンススキーマ
   * @param options リクエストオプション
   * @returns 検証済みのレスポンスデータ
   */
  async request<T extends z.ZodType>(
    url: URL,
    schema: T,
    options?: RequestInit,
  ): Promise<z.output<T>> {
    const response = await fetch(url, options);

    if (!response.ok) {
      const error = errorResponseSchema.parse(await response.json());

      throw new ApiError(
        error.message,
        response.status,
        error.code,
        error.errors,
      );
    }

    return schema.parse(await response.json());
  },
};
