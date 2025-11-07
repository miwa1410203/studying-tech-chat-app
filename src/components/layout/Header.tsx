"use client";

import { Button } from "../ui/Button";
import { Avatar } from "../ui/Avatar";
import { LearningLevelBadge } from "../ui/Badge";
import { User } from "@/types";

interface HeaderProps {
  user?: User;
  currentChannelName?: string;
  onMenuToggle?: () => void;
  onLogout?: () => void;
}

export const Header = ({
  user,
  currentChannelName,
  onMenuToggle,
  onLogout,
}: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* 左側: メニューボタンとチャンネル名 */}
        <div className="flex items-center space-x-4">
          <Button
            size="sm"
            variant="ghost"
            onClick={onMenuToggle}
            className="lg:hidden"
          >
            ☰
          </Button>

          <div className="hidden lg:block">
            <h1 className="text-xl font-bold text-blue-600">
              STUDYing Tech Chat
            </h1>
          </div>

          {currentChannelName && (
            <div className="flex items-center space-x-2">
              <span className="text-gray-400">|</span>
              <h2 className="text-lg font-semibold"># {currentChannelName}</h2>
            </div>
          )}
        </div>

        {/* 右側: ユーザー情報 */}
        {user && (
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2">
              <div className="text-right">
                <div className="text-sm font-medium">{user.name}</div>
                <LearningLevelBadge
                  level={user.learningLevel}
                  className="text-xs"
                />
              </div>
            </div>

            <Avatar
              src={user.image}
              fallback={user.name[0]}
              learningLevel={user.learningLevel}
              size="sm"
            />

            <Button
              size="sm"
              variant="ghost"
              onClick={onLogout}
              className="text-red-600 hover:text-red-800"
            >
              ログアウト
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

interface FooterProps {
  className?: string;
}

export const Footer = ({ className = "" }: FooterProps) => {
  return (
    <footer
      className={`bg-gray-50 border-t border-gray-200 py-4 px-6 ${className}`}
    >
      <div className="text-center text-sm text-gray-600">
        <p>
          © 2024 STUDYing Tech Chat App -
          プログラミング学習を支援するチャットアプリ
        </p>
        <div className="mt-2 space-x-4">
          <span>📚 学習レベル別サポート</span>
          <span>💻 コード共有機能</span>
          <span>🤝 質問・回答システム</span>
        </div>
      </div>
    </footer>
  );
};
