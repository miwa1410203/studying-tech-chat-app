"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";
import { LearningLevelBadge } from "../ui/Badge";
import { LearningStats } from "../ui/Progress";
import { User } from "@/types";

interface SidebarProps {
  user?: User;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

export const Sidebar = ({
  user,
  isOpen = true,
  onClose,
  className = "",
}: SidebarProps) => {
  const [activeTab, setActiveTab] = useState<"profile" | "stats">("profile");

  if (!user) {
    return null;
  }

  return (
    <>
      {/* オーバーレイ (モバイル用) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* サイドバー本体 */}
      <div
        className={`
          fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 z-50
          transform transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${isOpen ? "translate-x-0" : "translate-x-full"}
          ${className}
        `}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">ユーザー情報</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="lg:hidden"
          >
            ×
          </Button>
        </div>

        {/* タブナビゲーション */}
        <div className="flex border-b">
          <button
            className={`flex-1 py-3 px-4 text-sm font-medium ${
              activeTab === "profile"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
            onClick={() => setActiveTab("profile")}
          >
            プロフィール
          </button>
          <button
            className={`flex-1 py-3 px-4 text-sm font-medium ${
              activeTab === "stats"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
            onClick={() => setActiveTab("stats")}
          >
            学習統計
          </button>
        </div>

        {/* コンテンツエリア */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === "profile" && <ProfileTab user={user} />}
          {activeTab === "stats" && <StatsTab user={user} />}
        </div>
      </div>
    </>
  );
};

interface ProfileTabProps {
  user: User;
}

const ProfileTab = ({ user }: ProfileTabProps) => {
  return (
    <div className="space-y-6">
      {/* ユーザー基本情報 */}
      <Card>
        <CardContent className="p-4 text-center">
          <Avatar
            src={user.image}
            fallback={user.name[0]}
            learningLevel={user.learningLevel}
            size="xl"
            className="mx-auto mb-4"
          />
          <h4 className="text-lg font-semibold mb-2">{user.name}</h4>
          <LearningLevelBadge level={user.learningLevel} />

          {user.bio && (
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">
              {user.bio}
            </p>
          )}
        </CardContent>
      </Card>

      {/* 技術スタック */}
      {user.techStack && user.techStack.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">技術スタック</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex flex-wrap gap-2">
              {user.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* GitHubリンク */}
      {user.githubUrl && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">GitHub</span>
              <Button size="sm" variant="outline" asChild>
                <a
                  href={user.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs"
                >
                  プロフィール
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 参加日 */}
      <Card>
        <CardContent className="p-4">
          <div className="text-center">
            <div className="text-xs text-gray-500">参加日</div>
            <div className="text-sm font-medium">
              {new Date(user.createdAt).toLocaleDateString("ja-JP")}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface StatsTabProps {
  user: User;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const StatsTab = ({ user }: StatsTabProps) => {
  // 実際のアプリではAPIから取得
  const mockStats = {
    totalMessages: 150,
    codeSnippets: 25,
    questionsAsked: 12,
    questionsAnswered: 8,
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">学習活動</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <LearningStats {...mockStats} />
        </CardContent>
      </Card>

      {/* 最近のバッジ・達成項目 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">最近の実績</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <span className="text-lg">🏆</span>
              <div>
                <div className="text-sm font-medium">質問王</div>
                <div className="text-xs text-gray-500">10個の質問を投稿</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-lg">💡</span>
              <div>
                <div className="text-sm font-medium">回答者</div>
                <div className="text-xs text-gray-500">5つの質問に回答</div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-lg">📚</span>
              <div>
                <div className="text-sm font-medium">継続者</div>
                <div className="text-xs text-gray-500">7日連続でアクティブ</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
