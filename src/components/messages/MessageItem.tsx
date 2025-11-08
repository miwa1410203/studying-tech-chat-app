"use client";

import { Avatar } from "../ui/Avatar";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";

interface MessageItemProps {
  message: {
    id: string;
    content: string;
    user: {
      name: string;
      image?: string;
    };
    createdAt: Date;
  };
}

export function MessageItem({ message }: MessageItemProps) {
  return (
    <div className="group flex gap-3 px-4 py-2 hover:bg-gray-50">
      <Avatar
        src={message.user.image}
        alt={message.user.name}
        fallback={message.user.name.charAt(0)}
        className="w-10 h-10"
      />
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-gray-900">
            {message.user.name}
          </span>
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(message.createdAt, {
              addSuffix: true,
              locale: ja,
            })}
          </span>
        </div>
        <p className="text-gray-700 whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
