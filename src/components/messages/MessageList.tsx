"use client";

import { useEffect, useRef } from "react";
import { MessageItem } from "./MessageItem";
import { Card, CardContent } from "../ui/Card";
import { Message } from "@/types";

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
  loading?: boolean;
  onReply?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onDelete?: (messageId: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

export const MessageList = ({
  messages,
  currentUserId,
  loading = false,
  onReply,
  onReact,
  onDelete,
  onLoadMore,
  hasMore = false,
}: MessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // 新しいメッセージが来たら自動スクロール
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // 上方向スクロール時の追加読み込み
  useEffect(() => {
    const handleScroll = () => {
      if (!topRef.current || !hasMore || loading) return;

      const rect = topRef.current.getBoundingClientRect();
      if (rect.top >= -100) {
        onLoadMore?.();
      }
    };

    const element = topRef.current?.parentElement;
    element?.addEventListener("scroll", handleScroll);

    return () => {
      element?.removeEventListener("scroll", handleScroll);
    };
  }, [hasMore, loading, onLoadMore]);

  if (loading && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Card>
          <CardContent className="flex items-center space-x-2 p-6">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
            <span>メッセージを読み込み中...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Card>
          <CardContent className="text-center p-6">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-lg font-semibold mb-2">
              まだメッセージがありません
            </h3>
            <p className="text-muted-foreground">
              最初のメッセージを送信して会話を始めましょう！
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // メッセージを日付別にグループ化
  const groupedMessages = messages.reduce((groups, message) => {
    const date = new Date(message.createdAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {} as Record<string, Message[]>);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = now.toDateString();
    const yesterday = new Date(now.getTime() - 86400000).toDateString();

    if (dateString === today) {
      return "今日";
    } else if (dateString === yesterday) {
      return "昨日";
    } else {
      return date.toLocaleDateString("ja-JP", {
        month: "long",
        day: "numeric",
        weekday: "long",
      });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* 上方向読み込みインジケーター */}
      <div ref={topRef} className="h-1">
        {loading && hasMore && (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
          </div>
        )}
      </div>

      {/* メッセージリスト */}
      <div className="space-y-6">
        {Object.entries(groupedMessages).map(([dateString, dayMessages]) => (
          <div key={dateString}>
            {/* 日付セパレーター */}
            <div className="flex items-center justify-center py-2">
              <div className="bg-gray-100 px-3 py-1 rounded-full text-xs text-gray-600">
                {formatDate(dateString)}
              </div>
            </div>

            {/* その日のメッセージ */}
            <div className="space-y-1">
              {dayMessages.map((message, index) => {
                const prevMessage = dayMessages[index - 1];
                const showAvatar =
                  !prevMessage ||
                  prevMessage.senderId !== message.senderId ||
                  new Date(message.createdAt).getTime() -
                    new Date(prevMessage.createdAt).getTime() >
                    300000; // 5分以上間隔がある場合

                return (
                  <MessageItem
                    key={message.id}
                    message={message}
                    showAvatar={showAvatar}
                    onReply={onReply}
                    onReact={onReact}
                    onDelete={onDelete}
                    currentUserId={currentUserId}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 自動スクロール用の要素 */}
      <div ref={bottomRef} />
    </div>
  );
};
