"use client";

import { useState } from "react";
import Image from "next/image";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";
import { CodeBlock } from "../ui/CodeBlock";
import { Button } from "../ui/Button";
import { Message, MessageType } from "@/types";

interface MessageItemProps {
  message: Message;
  showAvatar?: boolean;
  onReply?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onDelete?: (messageId: string) => void;
  currentUserId?: string;
}

export const MessageItem = ({
  message,
  showAvatar = true,
  onReply,
  onReact,
  onDelete,
  currentUserId,
}: MessageItemProps) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const isOwnMessage = currentUserId === message.senderId;
  const commonEmojis = ["👍", "❤️", "😊", "👏", "🎉", "🤔"];

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderMessageContent = () => {
    switch (message.type) {
      case MessageType.CODE:
        return (
          <CodeBlock
            code={message.content}
            language={message.codeLanguage}
            showLineNumbers={true}
            className="mt-2"
          />
        );

      case MessageType.FILE:
        return (
          <div className="mt-2 p-3 border rounded-lg bg-gray-50">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">📎 {message.fileName}</span>
              {message.fileSize && (
                <span className="text-xs text-gray-500">
                  ({(message.fileSize / 1024).toFixed(1)}KB)
                </span>
              )}
            </div>
            {message.fileUrl && (
              <Button size="sm" variant="link" className="p-0 h-auto mt-1">
                ダウンロード
              </Button>
            )}
          </div>
        );

      case MessageType.IMAGE:
        return (
          <div className="mt-2">
            {message.fileUrl && (
              <Image
                src={message.fileUrl}
                alt={message.fileName || "画像"}
                className="max-w-md rounded-lg"
                width={400}
                height={300}
              />
            )}
          </div>
        );

      case MessageType.SYSTEM:
        return (
          <div className="italic text-sm text-gray-600">{message.content}</div>
        );

      default:
        return <div className="whitespace-pre-wrap">{message.content}</div>;
    }
  };

  if (message.type === MessageType.SYSTEM) {
    return (
      <div className="text-center py-2">
        <div className="inline-block bg-gray-100 px-3 py-1 rounded-full text-xs text-gray-600">
          {renderMessageContent()}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group flex space-x-3 p-3 hover:bg-gray-50 ${
        message.parentId ? "ml-6 border-l-2 border-gray-200" : ""
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* アバター */}
      {showAvatar && (
        <Avatar
          src={message.sender.image}
          fallback={message.sender.name[0]}
          learningLevel={message.sender.learningLevel}
        />
      )}

      {/* メッセージ本体 */}
      <div className="flex-1 min-w-0">
        {/* ユーザー情報とタイムスタンプ */}
        <div className="flex items-center space-x-2 mb-1">
          <span className="font-medium">{message.sender.name}</span>
          <Badge
            learningLevel={message.sender.learningLevel}
            className="text-xs"
          />
          <span className="text-xs text-gray-500">
            {formatTime(message.createdAt)}
          </span>
          {message.type === MessageType.CODE && (
            <Badge variant="outline" className="text-xs">
              Code
            </Badge>
          )}
        </div>

        {/* メッセージ内容 */}
        <div className="text-sm">{renderMessageContent()}</div>

        {/* タグ */}
        {message.tags && message.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.tags.map((tag) => (
              <Badge
                key={tag.id}
                tagCategory={tag.tag.category}
                className="text-xs"
              >
                {tag.tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* リアクション */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.reactions
              .reduce((acc, reaction) => {
                const existing = acc.find((r) => r.emoji === reaction.emoji);
                if (existing) {
                  existing.count++;
                  existing.userIds.push(reaction.userId);
                } else {
                  acc.push({
                    emoji: reaction.emoji,
                    count: 1,
                    userIds: [reaction.userId],
                  });
                }
                return acc;
              }, [] as Array<{ emoji: string; count: number; userIds: string[] }>)
              .map((reaction) => (
                <Button
                  key={reaction.emoji}
                  size="sm"
                  variant={
                    reaction.userIds.includes(currentUserId || "")
                      ? "default"
                      : "outline"
                  }
                  className="h-6 px-2 text-xs"
                  onClick={() => onReact?.(message.id, reaction.emoji)}
                >
                  {reaction.emoji} {reaction.count}
                </Button>
              ))}
          </div>
        )}

        {/* 返信メッセージ */}
        {message.replies && message.replies.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.replies.map((reply) => (
              <MessageItem
                key={reply.id}
                message={reply}
                showAvatar={false}
                onReply={onReply}
                onReact={onReact}
                onDelete={onDelete}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </div>

      {/* アクションボタン */}
      {showActions && (
        <div className="flex space-x-1">
          <div className="relative">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowReactionPicker(!showReactionPicker)}
            >
              😊
            </Button>
            {showReactionPicker && (
              <div className="absolute top-8 right-0 bg-white border rounded-lg shadow-lg p-2 z-10">
                <div className="grid grid-cols-3 gap-1">
                  {commonEmojis.map((emoji) => (
                    <Button
                      key={emoji}
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                      onClick={() => {
                        onReact?.(message.id, emoji);
                        setShowReactionPicker(false);
                      }}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => onReply?.(message.id)}
          >
            💬
          </Button>

          {isOwnMessage && onDelete && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDelete(message.id)}
              className="text-red-500 hover:text-red-700"
            >
              🗑️
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
