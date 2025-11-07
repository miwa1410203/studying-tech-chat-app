"use client";

import { useState } from "react";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";
import { MessageType } from "@/types";

interface MessageInputProps {
  onSendMessage: (data: {
    content: string;
    type: MessageType;
    codeLanguage?: string;
    parentId?: string;
  }) => Promise<void>;
  placeholder?: string;
  replyToMessageId?: string;
  replyToMessageContent?: string;
  onCancelReply?: () => void;
  disabled?: boolean;
}

export const MessageInput = ({
  onSendMessage,
  placeholder = "メッセージを入力...",
  replyToMessageId,
  replyToMessageContent,
  onCancelReply,
  disabled = false,
}: MessageInputProps) => {
  const [content, setContent] = useState("");
  const [messageType, setMessageType] = useState<MessageType>(MessageType.TEXT);
  const [codeLanguage, setCodeLanguage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() || isLoading) return;

    setIsLoading(true);

    try {
      await onSendMessage({
        content: content.trim(),
        type: messageType,
        codeLanguage:
          messageType === MessageType.CODE ? codeLanguage : undefined,
        parentId: replyToMessageId,
      });

      setContent("");
      setMessageType(MessageType.TEXT);
      setCodeLanguage("");
      onCancelReply?.();
    } catch (error) {
      console.error("メッセージ送信エラー:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void handleSubmit({
        preventDefault: () => {},
        target: e.target,
        currentTarget: e.currentTarget,
      } as React.FormEvent);
    }
  };

  const commonLanguages = [
    "javascript",
    "typescript",
    "python",
    "java",
    "cpp",
    "c",
    "html",
    "css",
    "sql",
    "bash",
    "json",
    "yaml",
  ];

  return (
    <Card className="p-4">
      {/* 返信インジケーター */}
      {replyToMessageId && replyToMessageContent && (
        <div className="mb-3 p-2 bg-gray-50 rounded border-l-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs text-gray-600 mb-1">返信先:</div>
              <div className="text-sm line-clamp-2">
                {replyToMessageContent}
              </div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={onCancelReply}
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          </div>
        </div>
      )}

      {/* メッセージタイプ選択 */}
      <div className="flex space-x-2 mb-3">
        <Button
          size="sm"
          variant={messageType === MessageType.TEXT ? "default" : "outline"}
          onClick={() => setMessageType(MessageType.TEXT)}
        >
          📝 テキスト
        </Button>
        <Button
          size="sm"
          variant={messageType === MessageType.CODE ? "default" : "outline"}
          onClick={() => setMessageType(MessageType.CODE)}
        >
          💻 コード
        </Button>
      </div>

      {/* コード言語選択 */}
      {messageType === MessageType.CODE && (
        <div className="mb-3">
          <div className="mb-2">
            <input
              type="text"
              value={codeLanguage}
              onChange={(e) => setCodeLanguage(e.target.value)}
              placeholder="言語を入力 (例: javascript)"
              className="w-full px-3 py-1 text-sm border rounded"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {commonLanguages.map((lang) => (
              <Badge
                key={lang}
                variant={codeLanguage === lang ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => setCodeLanguage(lang)}
              >
                {lang}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* メッセージ入力 */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={
            messageType === MessageType.CODE
              ? "コードを入力してください..."
              : placeholder
          }
          rows={messageType === MessageType.CODE ? 8 : 3}
          disabled={disabled || isLoading}
          className={messageType === MessageType.CODE ? "font-mono" : ""}
        />

        {/* プレビュー */}
        {content && messageType === MessageType.CODE && (
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-100 px-3 py-1 text-xs font-medium border-b">
              プレビュー {codeLanguage && `(${codeLanguage})`}
            </div>
            <pre className="p-3 text-sm overflow-x-auto">
              <code className={codeLanguage ? `language-${codeLanguage}` : ""}>
                {content}
              </code>
            </pre>
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="text-xs text-gray-500">Ctrl/Cmd + Enter で送信</div>

          <Button
            type="submit"
            disabled={!content.trim() || disabled || isLoading}
          >
            {isLoading ? "送信中..." : "送信"}
          </Button>
        </div>
      </form>
    </Card>
  );
};
