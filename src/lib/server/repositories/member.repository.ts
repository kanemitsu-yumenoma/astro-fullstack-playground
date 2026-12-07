import { db } from "../db";
import { members } from "../db/schema";
import { eq } from "drizzle-orm";

/**
 * 会員 リポジトリ
 */
export const memberRepository = {
  /**
   * 会員登録
   *
   * @param input 名前、メールアドレス
   * @returns 会員情報
   */
  async create(input: { name: string; email: string }) {
    const [member] = await db
      .insert(members)
      .values({
        name: input.name,
        email: input.email,
      })
      .returning();

    return member;
  },

  /**
   * 会員を全取得
   */
  async findAll() {
    return await db.select().from(members);
  },

  /**
   * 会員情報を更新
   *
   * @param input 更新対象のIDと変更する情報
   */
  async update(input: { id: number; name: string; email: string }) {
    const { id, ...values } = input;

    const [member] = await db
      .update(members)
      .set({
        ...values,
        updatedAt: new Date(),
      })
      .where(eq(members.id, id))
      .returning();

    return member;
  },

  /**
   * 会員を削除
   *
   * @param id 削除対象のID
   */
  async delete(id: number) {
    return await db.delete(members).where(eq(members.id, id)).returning();
  },
};
