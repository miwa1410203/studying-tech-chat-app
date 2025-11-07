"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge, LearningLevelBadge } from "../ui/Badge";
import { Avatar } from "../ui/Avatar";
import { Channel, LearningLevel, ChannelType } from "@/types";

interface ChannelCardProps {
  channel: Channel;
  isActive?: boolean;
  onClick?: () => void;
}

export const ChannelCard = ({
  channel,
  isActive = false,
  onClick,
}: ChannelCardProps) => {
  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isActive ? "ring-2 ring-primary" : ""
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold"># {channel.name}</h3>
              {channel.type !== ChannelType.PUBLIC && (
                <Badge variant="outline" className="text-xs">
                  {channel.type === ChannelType.PRIVATE
                    ? "Private"
                    : channel.type === ChannelType.DM
                    ? "DM"
                    : "Study Room"}
                </Badge>
              )}
              {channel.isQuestionOnly && (
                <Badge variant="destructive" className="text-xs">
                  質問専用
                </Badge>
              )}
            </div>

            {channel.description && (
              <p className="text-sm text-muted-foreground mb-3">
                {channel.description}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {channel.learningLevel && (
                  <LearningLevelBadge level={channel.learningLevel} />
                )}
                {channel.category && (
                  <Badge variant="secondary" className="text-xs">
                    {channel.category}
                  </Badge>
                )}
              </div>

              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <span>{channel._count?.members || 0} メンバー</span>
                <span>•</span>
                <span>{channel._count?.messages || 0} メッセージ</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface ChannelListProps {
  channels: Channel[];
  activeChannelId?: string;
  onChannelSelect: (channelId: string) => void;
  onCreateChannel?: () => void;
  loading?: boolean;
  levelFilter?: LearningLevel | null;
  categoryFilter?: string | null;
  onLevelFilterChange?: (level: LearningLevel | null) => void;
  onCategoryFilterChange?: (category: string | null) => void;
}

export const ChannelList = ({
  channels,
  activeChannelId,
  onChannelSelect,
  onCreateChannel,
  loading = false,
  levelFilter,
  categoryFilter,
  onLevelFilterChange,
  onCategoryFilterChange,
}: ChannelListProps) => {
  const [showFilters, setShowFilters] = useState(false);

  const filteredChannels = channels.filter((channel) => {
    if (levelFilter && channel.learningLevel !== levelFilter) {
      return false;
    }
    if (categoryFilter && channel.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  const categories = Array.from(
    new Set(channels.map((c) => c.category).filter(Boolean))
  );

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-gray-200 rounded mb-2" />
              <div className="h-3 bg-gray-200 rounded w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">チャンネル</h2>
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowFilters(!showFilters)}
          >
            フィルター
          </Button>
          {onCreateChannel && (
            <Button size="sm" onClick={onCreateChannel}>
              + 作成
            </Button>
          )}
        </div>
      </div>

      {/* フィルター */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  学習レベル
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={levelFilter === null ? "default" : "outline"}
                    onClick={() => onLevelFilterChange?.(null)}
                  >
                    すべて
                  </Button>
                  {Object.values(LearningLevel).map((level) => (
                    <Button
                      key={level}
                      size="sm"
                      variant={levelFilter === level ? "default" : "outline"}
                      onClick={() => onLevelFilterChange?.(level)}
                    >
                      {level === LearningLevel.BEGINNER
                        ? "初心者"
                        : level === LearningLevel.INTERMEDIATE
                        ? "中級者"
                        : "上級者"}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  カテゴリ
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={categoryFilter === null ? "default" : "outline"}
                    onClick={() => onCategoryFilterChange?.(null)}
                  >
                    すべて
                  </Button>
                  {categories.map((category) => (
                    <Button
                      key={category}
                      size="sm"
                      variant={
                        categoryFilter === category ? "default" : "outline"
                      }
                      onClick={() => onCategoryFilterChange?.(category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* チャンネルリスト */}
      <div className="space-y-2">
        {filteredChannels.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-muted-foreground">
              チャンネルが見つかりません
            </CardContent>
          </Card>
        ) : (
          filteredChannels.map((channel) => (
            <ChannelCard
              key={channel.id}
              channel={channel}
              isActive={channel.id === activeChannelId}
              onClick={() => onChannelSelect(channel.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
