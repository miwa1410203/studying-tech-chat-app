import { NextRequest } from "next/server";
import OpenAI from "openai";
import { createServerSupabase } from "@/lib/supabase";
import {
  successResponse,
  errorResponse,
  withErrorHandler,
  getRequestBody,
} from "@/lib/api";

// OpenAI クライアントの初期化
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  channelId?: string;
}

export const POST = withErrorHandler(async (request: NextRequest) => {
  // 認証チェック
  const supabase = createServerSupabase();
  const {
    data: { session },
    error: authError,
  } = await supabase.auth.getSession();

  if (authError || !session) {
    return errorResponse("認証が必要です", 401);
  }

  // リクエストボディの取得
  const body = await getRequestBody<ChatRequest>(request);

  if (!body.messages || !Array.isArray(body.messages)) {
    return errorResponse("メッセージは必須です", 400);
  }

  if (body.messages.length === 0) {
    return errorResponse("メッセージが空です", 400);
  }

  // OpenAI APIキーの確認
  if (!process.env.OPENAI_API_KEY) {
    return errorResponse("OpenAI APIキーが設定されていません", 500);
  }

  try {
    // システムプロンプトを追加（学習特化型チャットボット）
    const systemMessage: ChatMessage = {
      role: "system",
      content: `あなたは「STUDYing Tech Chat App」のAIアシスタントです。
主にプログラミング学習者をサポートする役割があります。

特徴：
- 初心者から上級者まで、学習レベルに応じた回答を心がける
- コードの解説は具体的で分かりやすく
- 学習のコツやベストプラクティスも含める
- 質問が不明確な場合は適切な質問で聞き返す
- 日本語で丁寧に回答する

回答時は以下を意識してください：
1. 技術的正確性を重視
2. 実践的なアドバイスの提供
3. 学習者の成長を促す内容
4. 適切なリソースの紹介`,
    };

    const messagesWithSystem = [systemMessage, ...body.messages];

    // OpenAI API呼び出し
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messagesWithSystem,
      max_tokens: 1000,
      temperature: 0.7,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0,
    });

    const aiResponse = completion.choices[0]?.message;

    if (!aiResponse) {
      return errorResponse("AI応答を取得できませんでした", 500);
    }

    return successResponse(
      {
        message: aiResponse,
        usage: completion.usage,
      },
      "AI応答が生成されました"
    );
  } catch (error) {
    console.error("OpenAI API Error:", error);

    if (error instanceof Error) {
      // レート制限エラーの処理
      if (error.message.includes("rate limit")) {
        return errorResponse(
          "APIの制限に達しました。しばらく待ってから再試行してください",
          429
        );
      }

      // その他のOpenAIエラー
      return errorResponse("AI応答の生成に失敗しました: " + error.message, 500);
    }

    return errorResponse("AI応答の生成中に予期しないエラーが発生しました", 500);
  }
});
