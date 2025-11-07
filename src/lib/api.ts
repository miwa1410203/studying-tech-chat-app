import { NextRequest, NextResponse } from "next/server";

// APIレスポンスの型
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

// 成功レスポンス
export function successResponse<T>(data: T, message?: string): NextResponse {
  return NextResponse.json({
    data,
    message,
  } as ApiResponse<T>);
}

// エラーレスポンス
export function errorResponse(
  error: string,
  status: number = 400
): NextResponse {
  return NextResponse.json(
    {
      error,
    } as ApiResponse,
    { status }
  );
}

// バリデーションエラー
export function validationError(errors: Record<string, string>): NextResponse {
  return NextResponse.json(
    {
      error: "バリデーションエラー",
      data: errors,
    } as ApiResponse,
    { status: 422 }
  );
}

// 認証エラー
export function unauthorizedError(
  message: string = "認証が必要です"
): NextResponse {
  return NextResponse.json(
    {
      error: message,
    } as ApiResponse,
    { status: 401 }
  );
}

// 権限エラー
export function forbiddenError(
  message: string = "権限がありません"
): NextResponse {
  return NextResponse.json(
    {
      error: message,
    } as ApiResponse,
    { status: 403 }
  );
}

// 404エラー
export function notFoundError(
  message: string = "リソースが見つかりません"
): NextResponse {
  return NextResponse.json(
    {
      error: message,
    } as ApiResponse,
    { status: 404 }
  );
}

// リクエストボディの取得とバリデーション
export async function getRequestBody<T>(request: NextRequest): Promise<T> {
  try {
    const body = await request.json();
    return body as T;
  } catch {
    throw new Error("不正なJSONフォーマット");
  }
}

// クエリパラメータの取得
export function getQueryParam(
  request: NextRequest,
  param: string,
  defaultValue?: string
): string | undefined {
  const url = new URL(request.url);
  return url.searchParams.get(param) || defaultValue;
}

// ページネーション用のクエリ解析
export function getPaginationParams(request: NextRequest) {
  const page = parseInt(getQueryParam(request, "page", "1") || "1");
  const limit = parseInt(getQueryParam(request, "limit", "20") || "20");
  const skip = (page - 1) * limit;

  return {
    page: Math.max(1, page),
    limit: Math.min(100, Math.max(1, limit)), // 最大100件まで
    skip,
    take: Math.min(100, Math.max(1, limit)),
  };
}

// エラーハンドラー（パラメータ付きルート用）
export function withErrorHandlerParams<T>(
  handler: (request: NextRequest, context: T) => Promise<NextResponse>
) {
  return async (request: NextRequest, context: T) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error("API Error:", error);

      if (error instanceof Error) {
        return errorResponse(error.message, 500);
      }

      return errorResponse("内部サーバーエラー", 500);
    }
  };
}

// エラーハンドラー
export function withErrorHandler(
  handler: (
    request: NextRequest,
    context?: Record<string, unknown>
  ) => Promise<NextResponse>
) {
  return async (request: NextRequest, context?: Record<string, unknown>) => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error("API Error:", error);

      if (error instanceof Error) {
        return errorResponse(error.message, 500);
      }

      return errorResponse("内部サーバーエラー", 500);
    }
  };
}

// CORS設定
export function setCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, PATCH, OPTIONS"
  );
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With"
  );
  return response;
}

// バリデーション関数
export const validators = {
  email: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  password: (password: string): boolean => {
    return password.length >= 8;
  },

  channelName: (name: string): boolean => {
    const channelNameRegex = /^[a-z0-9_-]+$/;
    return channelNameRegex.test(name) && name.length >= 2 && name.length <= 50;
  },

  required: (value: unknown): boolean => {
    if (typeof value === "string") {
      return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
  },
};
