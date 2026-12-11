import { memberRepository } from "../repositories/member.repository";
import { BadRequestError, NotFoundError } from "../errors/app-error";

/**
 * 会員サービス
 */
export const memberService = {
  /**
   * 会員登録
   */
  async create(input: { name: string; email: string }) {
    // メールアドレスの重複チェック
    const existingMember = await memberRepository.findByEmail(input.email);
    if (existingMember) {
      throw new BadRequestError("このメールアドレスは既に使用されています。");
    }

    return memberRepository.insert(input);
  },

  /**
   * 会員を検索する
   *
   * @param input query: 名前 or メールアドレス, page: 表示するページ, limit: 1ページに表示する件数
   * @return ページングされた会員リスト
   */
  async list(input: { query?: string; page: number; limit: number }) {
    const { items, total } = await memberRepository.listPage(input);

    return {
      items,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
    };
  },
  /**
   * 会員情報を更新
   *
   * @param input 更新対象のIDと変更する情報
   */
  async update(input: { id: number; name: string; email: string }) {
    // メールアドレスの重複チェック
    const existingMember = await memberRepository.findByEmail(input.email);
    if (existingMember && existingMember.id !== input.id) {
      throw new BadRequestError("このメールアドレスは既に使用されています。");
    }

    const updatedMember = await memberRepository.update(input);
    // 更新対象会員の存在チェック
    if (!updatedMember) {
      throw new NotFoundError("更新対象の会員が存在しません。");
    }

    return updatedMember;
  },

  /**
   * 会員を削除
   *
   * @param id 削除対象のID
   */
  async delete(id: number) {
    const deletedMember = await memberRepository.delete(id);
    // 削除対象会員の存在チェック
    if (!deletedMember) {
      throw new NotFoundError("削除対象の会員が存在しません。");
    }

    return deletedMember;
  },

  /**
   * 会員をIDで取得
   *
   * @param id 検索対象の会員ID
   */
  async findById(id: number) {
    const member = await memberRepository.findById(id);
    if (!member) {
      throw new NotFoundError("会員が存在しません。");
    }

    return member;
  },
};
