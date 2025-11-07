import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getRequestBody,
  successResponse,
  errorResponse,
  validationError,
  validators,
  withErrorHandler,
} from "@/lib/api";
import { LearningLevel } from "@/types";
import bcrypt from "bcryptjs";

interface SignupRequest {
  name: string;
  email: string;
  password: string;
  learningLevel: LearningLevel;
  techStack: string[];
}

export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await getRequestBody<SignupRequest>(request);

  // バリデーション
  const errors: Record<string, string> = {};

  if (!validators.required(body.name)) {
    errors.name = "名前は必須です";
  } else if (body.name.length > 50) {
    errors.name = "名前は50文字以内で入力してください";
  }

  if (!validators.email(body.email)) {
    errors.email = "有効なメールアドレスを入力してください";
  }

  if (!validators.password(body.password)) {
    errors.password = "パスワードは8文字以上で入力してください";
  }

  if (!Object.values(LearningLevel).includes(body.learningLevel)) {
    errors.learningLevel = "有効な学習レベルを選択してください";
  }

  if (!Array.isArray(body.techStack)) {
    errors.techStack = "技術スタックは配列で指定してください";
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  // メールアドレス重複チェック
  const existingUser = await prisma.user.findUnique({
    where: { email: body.email },
  });

  if (existingUser) {
    return errorResponse("このメールアドレスは既に登録されています", 409);
  }

  // パスワードハッシュ化
  const hashedPassword = await bcrypt.hash(body.password, 12);

  // ユーザー作成
  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      password: hashedPassword,
      learningLevel: body.learningLevel,
      techStack: body.techStack,
    },
    select: {
      id: true,
      name: true,
      email: true,
      learningLevel: true,
      techStack: true,
      createdAt: true,
    },
  });

  return successResponse(user, "ユーザー登録が完了しました");
});
