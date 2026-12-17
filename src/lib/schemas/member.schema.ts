import { z } from "astro/zod";
import { paginationSchema } from "./pagination.schema.ts";

export const memberFormSchema = z.object({
  name: z.string().min(1, "名前を入力してください").max(100),
  email: z.email("メールアドレスを正しく入力してください"),
});

export type MemberFormInput = z.infer<typeof memberFormSchema>;

export const memberResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  status: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

/**
 * 会員登録用スキーマ
 */
export const createMemberSchema = memberFormSchema;

export const createMemberResponseSchema = memberResponseSchema;

export type CreateMemberRequest = z.infer<typeof createMemberSchema>;

/**
 * 会員検索用スキーマ
 */
export const listMemberQuerySchema = z.object({
  query: z.string().trim().optional(), // 名前 or メールアドレスを受け付ける
  page: z.coerce.number().int().min(1).default(1), // デフォルトは1ページ目
  limit: z.coerce.number().int().min(1).max(100).default(20), // デフォルトは20件/ページ
});

/**
 * 会員リストレスポンススキーマ
 */
export const memberListResponseSchema = z.object({
  items: z.array(memberResponseSchema),
  pagination: paginationSchema,
});

export type MemberResponse = z.infer<typeof memberResponseSchema>;

export type MemberListResponse = z.infer<typeof memberListResponseSchema>;

/**
 * 会員更新用スキーマ
 */
export const updateMemberSchema = memberFormSchema;

export type UpdateMemberRequest = z.infer<typeof updateMemberSchema>;

/**
 * 会員取得用スキーマ
 */
export const memberIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
export type GetByIdRequest = z.infer<typeof memberIdParamSchema>;
