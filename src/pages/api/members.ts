import { memberRepository } from "../../lib/server/repositories/member.repository";

// TODO APIRouteの型エラーを直す
/**
 * 会員リスト取得API
 */
export const GET = async () => {
  const member = await memberRepository.findAll();

  return new Response(JSON.stringify(member), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員登録API
 */
export const POST = async ({ request }: { request: Request }) => {
  const input = await request.json();

  const member = await memberRepository.create({
    name: input.name,
    email: input.email,
  });

  return new Response(JSON.stringify(member), {
    status: 201,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員更新API
 */
export const PUT = async ({ request }: { request: Request }) => {
  const input = await request.json();

  const member = await memberRepository.update({
    id: input.id,
    name: input.name,
    email: input.email,
  });

  return new Response(JSON.stringify(member), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};

/**
 * 会員削除API
 */
export const DELETE = async ({ request }: { request: Request }) => {
  const input = await request.json();

  const members = await memberRepository.delete(input.id);

  return new Response(JSON.stringify(members), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
};
