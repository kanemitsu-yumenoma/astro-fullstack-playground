import { z } from "astro/zod";

const memberFields = {
  name: z.string().min(1, "名前を入力してください").max(100),
  email: z.email("メールアドレスを正しく入力してください"),
};

/**
 * 会員登録用スキーマ
 */
export const createMemberSchema = z.object(memberFields);

/**
 * 会員検索用スキーマ
 */
export const listMemberQuerySchema = z.object({
  q: z.string().trim().optional(), // 名前 or メールアドレスを受け付ける
  page: z.coerce.number().int().min(1).default(1), // デフォルトは1ページ目
  limit: z.coerce.number().int().min(1).max(100).default(20), // デフォルトは20件/ページ
});

/**
 * 会員更新用スキーマ
 */
export const updateMemberSchema = z.object({
  id: z.number().int().positive(),
  ...memberFields,
});

/**
 * 会員削除用スキーマ
 */
export const deleteMemberSchema = z.object({
  id: z.number().int().positive(),
});
