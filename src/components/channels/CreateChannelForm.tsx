"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { LearningLevel } from "@/types";

interface CreateChannelFormProps {
  onSubmit: (data: {
    name: string;
    description?: string;
    category?: string;
    learningLevel?: LearningLevel;
    isQuestionOnly: boolean;
  }) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  error?: string;
}

export const CreateChannelForm = ({
  onSubmit,
  onCancel,
  isLoading = false,
  error,
}: CreateChannelFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    learningLevel: undefined as LearningLevel | undefined,
    isQuestionOnly: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const submitData = {
      ...formData,
      description: formData.description || undefined,
      category: formData.category || undefined,
    };

    await onSubmit(submitData);
  };

  const commonCategories = [
    "フロントエンド",
    "バックエンド",
    "データベース",
    "インフラ",
    "モバイル",
    "AI・機械学習",
    "質問・相談",
    "雑談",
    "学習報告",
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>新しいチャンネルを作成</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 text-sm text-red-800 bg-red-100 rounded-md">
              {error}
            </div>
          )}

          {/* チャンネル名 */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              チャンネル名 *
            </label>
            <Input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  name: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-_]/g, ""),
                }))
              }
              placeholder="例: react-help"
              required
            />
            <p className="text-xs text-muted-foreground">
              英小文字、数字、ハイフン、アンダースコアのみ使用可能
            </p>
          </div>

          {/* 説明 */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              説明
            </label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="このチャンネルの目的や使い方を説明..."
              rows={3}
            />
          </div>

          {/* カテゴリ */}
          <div className="space-y-3">
            <label className="text-sm font-medium">カテゴリ</label>
            <Input
              type="text"
              value={formData.category}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, category: e.target.value }))
              }
              placeholder="カスタムカテゴリ名"
            />
            <div className="flex flex-wrap gap-2">
              {commonCategories.map((category) => (
                <Badge
                  key={category}
                  variant={
                    formData.category === category ? "default" : "outline"
                  }
                  className="cursor-pointer"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      category: prev.category === category ? "" : category,
                    }))
                  }
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>

          {/* 学習レベル */}
          <div className="space-y-3">
            <label className="text-sm font-medium">対象学習レベル</label>
            <div className="flex space-x-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="learningLevel"
                  checked={formData.learningLevel === undefined}
                  onChange={() =>
                    setFormData((prev) => ({
                      ...prev,
                      learningLevel: undefined,
                    }))
                  }
                  className="mr-2"
                />
                すべてのレベル
              </label>
              {Object.values(LearningLevel).map((level) => (
                <label key={level} className="flex items-center">
                  <input
                    type="radio"
                    name="learningLevel"
                    value={level}
                    checked={formData.learningLevel === level}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        learningLevel: e.target.value as LearningLevel,
                      }))
                    }
                    className="mr-2"
                  />
                  <Badge learningLevel={level}>
                    {level === LearningLevel.BEGINNER
                      ? "初心者"
                      : level === LearningLevel.INTERMEDIATE
                      ? "中級者"
                      : "上級者"}
                  </Badge>
                </label>
              ))}
            </div>
          </div>

          {/* 質問専用チャンネル */}
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isQuestionOnly}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isQuestionOnly: e.target.checked,
                  }))
                }
                className="mr-2"
              />
              <span className="text-sm font-medium">質問専用チャンネル</span>
            </label>
            <p className="text-xs text-muted-foreground">
              チェックすると、質問とその回答のみが投稿できるチャンネルになります
            </p>
          </div>

          {/* アクションボタン */}
          <div className="flex space-x-3 pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
              >
                キャンセル
              </Button>
            )}
            <Button type="submit" disabled={isLoading || !formData.name.trim()}>
              {isLoading ? "チャンネル作成中..." : "チャンネルを作成"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
