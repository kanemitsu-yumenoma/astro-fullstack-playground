import { ApiError } from "../../client/errors/api-errors";
import type { MemberFormInput } from "../../schemas/member.schema";

export type MemberFormResult =
  | { success: true }
  | {
      success: false;
      input: MemberFormInput;
      errorMessage?: string;
      fieldErrors: Record<string, string[]>;
    };

interface MemberFormOptions {
  request: Request;
  getInitialInput: () => MemberFormInput | Promise<MemberFormInput>;
  onSubmit: (input: MemberFormInput) => Promise<unknown>;
}

export const handleMemberForm = async ({
  request,
  getInitialInput,
  onSubmit,
}: MemberFormOptions): Promise<MemberFormResult> => {
  if (request.method !== "POST") {
    return {
      success: false,
      input: await getInitialInput(),
      fieldErrors: {},
    };
  }

  const formData = await request.formData();
  const input: MemberFormInput = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };

  try {
    await onSubmit(input);
    return { success: true };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return {
      success: false,
      input,
      errorMessage: error.message,
      fieldErrors: error.errors ?? {},
    };
  }
};
