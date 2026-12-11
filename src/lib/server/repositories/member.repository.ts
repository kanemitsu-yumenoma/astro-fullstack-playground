import { db } from "../db";
import type { Member } from "../db/schema";
import { members } from "../db/schema";
import { asc, count, eq, ilike, or } from "drizzle-orm";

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
  async insert(input: { name: string; email: string }) {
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
  async findAll(): Promise<Member[]> {
    return await db.select().from(members);
  },

  /**
   * 会員をページングで取得
   *
   * @param input
   */
  async listPage(input: {
    query?: string;
    page: number;
    limit: number;
  }): Promise<{
    items: Member[];
    total: number;
  }> {
    const where = input.query
      ? or(
          ilike(members.name, `%${input.query}%`),
          ilike(members.email, `%${input.query}%`),
        )
      : undefined;

    // 表示する会員ページと、検索条件に一致する会員の全件数を取得
    const [items, countResult] = await Promise.all([
      db
        .select()
        .from(members)
        .where(where)
        .orderBy(asc(members.id))
        .limit(input.limit)
        .offset((input.page - 1) * input.limit),

      db.select({ total: count() }).from(members).where(where),
    ]);

    return {
      items,
      total: countResult[0].total,
    };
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
    const [member] = await db
      .delete(members)
      .where(eq(members.id, id))
      .returning();

    return member;
  },

  /**
   * メールアドレスで会員を取得
   *
   * @param email メールアドレス
   */
  async findByEmail(email: string) {
    const [member] = await db
      .select()
      .from(members)
      .where(eq(members.email, email));

    return member;
  },

  /**
   * メールアドレスを会員IDで取得
   *
   * @param id 会員ID
   */
  async findById(id: number): Promise<Member | undefined> {
    const [member] = await db.select().from(members).where(eq(members.id, id));

    return member;
  },
};
