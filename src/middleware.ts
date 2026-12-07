import { defineMiddleware } from "astro:middleware";
import { AppError, BadRequestError } from "./lib/server/errors/app-error";

export const onRequest = defineMiddleware(async (context, next) => {
  try {
    return await next();
  } catch (error) {
    console.error(error);

    if (!context.url.pathname.startsWith("/api/")) {
      throw error;
    }

    // 共通のエラーハンドリング
    if (error instanceof AppError) {
      return new Response(
        JSON.stringify({
          code: error.code,
          message: error.message,
          ...(error instanceof BadRequestError && error.errors
            ? { errors: error.errors }
            : {}),
        }),
        {
          status: error.status,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }

    return new Response(
      JSON.stringify({
        code: "INTERNAL_SERVER_ERROR",
        message: "サーバー内部でエラーが発生しました",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
});
