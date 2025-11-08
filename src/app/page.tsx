"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export default function Home() {
  const [selectedChannel, setSelectedChannel] = useState("general");
  const [messageInput, setMessageInput] = useState("");

  // チャンネルごとのメッセージデータ
  const [channelMessages, setChannelMessages] = useState({
    general: [
      {
        id: 1,
        user: "田中太郎",
        content: "おはようございます！今日もよろしくお願いします。",
        time: "09:00",
        level: "beginner",
      },
      {
        id: 2,
        user: "佐藤花子",
        content: "おはようございます！今日も頑張りましょう。",
        time: "09:05",
        level: "intermediate",
      },
    ],
    questions: [
      {
        id: 1,
        user: "田中太郎",
        content: "ReactのuseEffectについて質問があります。",
        time: "10:30",
        level: "beginner",
      },
      {
        id: 2,
        user: "佐藤花子",
        content:
          "useEffectは副作用を扱うためのフックですね。具体的にはどの部分でお困りですか？",
        time: "10:32",
        level: "intermediate",
      },
      {
        id: 3,
        user: "AI Assistant",
        content:
          "useEffectの使い方について説明しますね。\\n\\n```javascript\\nuseEffect(() => {\\n  // 副作用の処理\\n}, [依存配列]);\\n```\\n\\n依存配列に応じて実行タイミングが変わります。",
        time: "10:33",
        level: "advanced",
      },
    ],
    javascript: [
      {
        id: 1,
        user: "山田太郎",
        content: "非同期処理のasync/awaitの使い方について教えてください。",
        time: "11:00",
        level: "beginner",
      },
      {
        id: 2,
        user: "鈴木花子",
        content: "async/awaitはPromiseをより読みやすく書くための構文ですね。",
        time: "11:05",
        level: "intermediate",
      },
    ],
    react: [
      {
        id: 1,
        user: "高橋太郎",
        content: "Reactのhooksの使い分けについて質問があります。",
        time: "14:00",
        level: "intermediate",
      },
    ],
    nextjs: [
      {
        id: 1,
        user: "伊藤花子",
        content: "Next.js 13のApp Routerについて教えてください。",
        time: "15:00",
        level: "advanced",
      },
      {
        id: 2,
        user: "AI Assistant",
        content:
          "App Routerはfile-system based routingを使用した新しいルーティングシステムです。",
        time: "15:02",
        level: "advanced",
      },
    ],
  });

  const [isLoading, setIsLoading] = useState(false);

  // 現在のチャンネルのメッセージを取得
  const messages =
    channelMessages[selectedChannel as keyof typeof channelMessages] || [];

  // チャンネルのメッセージを更新する関数
  const updateChannelMessages = (
    channelId: string,
    newMessages: typeof messages
  ) => {
    setChannelMessages((prev) => ({
      ...prev,
      [channelId]: newMessages,
    }));
  };

  // チャンネルデータ
  const channels = [
    { id: "general", name: "一般", members: 24, unread: 3 },
    { id: "questions", name: "質問", members: 18, unread: 0 },
    { id: "javascript", name: "JavaScript", members: 42, unread: 1 },
    { id: "react", name: "React", members: 35, unread: 0 },
    { id: "nextjs", name: "Next.js", members: 28, unread: 2 },
  ];

  // メッセージ送信処理
  const handleSendMessage = async () => {
    if (!messageInput.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      user: "あなた",
      content: messageInput,
      time: new Date().toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      level: "intermediate",
    };

    updateChannelMessages(selectedChannel, [...messages, newMessage]);
    setMessageInput("");
  };

  // AI機能処理
  const handleAIChat = async () => {
    if (!messageInput.trim()) return;

    setIsLoading(true);

    // ユーザーメッセージを追加
    const userMessage = {
      id: messages.length + 1,
      user: "あなた",
      content: messageInput,
      time: new Date().toLocaleTimeString("ja-JP", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      level: "intermediate",
    };

    const newMessages = [...messages, userMessage];
    updateChannelMessages(selectedChannel, newMessages);
    setMessageInput("");

    try {
      // AI APIを呼び出し
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: userMessage.content,
            },
          ],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage = {
          id: newMessages.length + 1,
          user: "AI Assistant",
          content: data.data.message.content,
          time: new Date().toLocaleTimeString("ja-JP", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          level: "advanced",
        };
        updateChannelMessages(selectedChannel, [...newMessages, aiMessage]);
      } else {
        // AI が利用できない場合のフォールバック
        const fallbackMessage = {
          id: newMessages.length + 1,
          user: "AI Assistant",
          content:
            "申し訳ございません。AI機能は現在利用できません。環境変数の設定をご確認ください。",
          time: new Date().toLocaleTimeString("ja-JP", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          level: "advanced",
        };
        updateChannelMessages(selectedChannel, [
          ...newMessages,
          fallbackMessage,
        ]);
      }
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorMessage = {
        id: newMessages.length + 1,
        user: "AI Assistant",
        content: "申し訳ございません。接続エラーが発生しました。",
        time: new Date().toLocaleTimeString("ja-JP", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        level: "advanced",
      };
      updateChannelMessages(selectedChannel, [...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Enterキーでメッセージ送信
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* サイドバー */}
      <div className="w-64 bg-gray-800 text-white">
        {/* ヘッダー */}
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-blue-400">
            STUDYing Tech Chat
          </h1>
          <p className="text-sm text-gray-300">学習者のためのチャットアプリ</p>
        </div>

        {/* チャンネル一覧 */}
        <div className="p-3">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">
            チャンネル
          </h2>
          <div className="space-y-1">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setSelectedChannel(channel.id)}
                className={`w-full flex items-center justify-between p-2 rounded hover:bg-gray-700 transition-colors ${
                  selectedChannel === channel.id ? "bg-blue-600" : ""
                }`}
              >
                <div className="flex items-center">
                  <span className="mr-2">#</span>
                  <span className="text-sm">{channel.name}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-gray-400">
                    {channel.members}
                  </span>
                  {channel.unread > 0 && (
                    <Badge
                      variant="destructive"
                      className="text-xs px-1.5 py-0.5"
                    >
                      {channel.unread}
                    </Badge>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* オンラインユーザー */}
        <div className="p-3">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">
            オンライン
          </h2>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm">田中太郎</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm">佐藤花子</span>
            </div>
          </div>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 flex flex-col">
        {/* チャンネルヘッダー */}
        <div className="h-16 bg-white border-b border-gray-200 flex items-center px-6">
          <div className="flex items-center">
            <span className="text-xl text-gray-600 mr-2">#</span>
            <h2 className="text-lg font-semibold">
              {channels.find((ch) => ch.id === selectedChannel)?.name}
            </h2>
            <div className="ml-4 text-sm text-gray-500">
              {channels.find((ch) => ch.id === selectedChannel)?.members}{" "}
              メンバー
            </div>
          </div>
        </div>

        {/* メッセージエリア */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className="flex space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                {message.user === "AI Assistant"
                  ? "AI"
                  : message.user.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline space-x-2">
                  <span className="font-semibold">{message.user}</span>
                  <Badge
                    variant={
                      message.level === "beginner"
                        ? "beginner"
                        : message.level === "intermediate"
                        ? "intermediate"
                        : "advanced"
                    }
                    className="text-xs"
                  >
                    {message.level === "beginner"
                      ? "初心者"
                      : message.level === "intermediate"
                      ? "中級者"
                      : "上級者"}
                  </Badge>
                  <span className="text-xs text-gray-500">{message.time}</span>
                </div>
                <div className="mt-1">
                  {message.content.includes("```") ? (
                    <div>
                      {message.content.split("```").map((part, index) =>
                        index % 2 === 0 ? (
                          <p key={index} className="whitespace-pre-wrap">
                            {part}
                          </p>
                        ) : (
                          <pre
                            key={index}
                            className="bg-gray-800 text-green-400 p-3 rounded mt-2 mb-2 overflow-x-auto"
                          >
                            <code>{part}</code>
                          </pre>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* メッセージ入力エリア */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex space-x-2">
            <Input
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`#${
                channels.find((ch) => ch.id === selectedChannel)?.name
              } にメッセージを送信...`}
              className="flex-1"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || isLoading}
            >
              送信
            </Button>
            <Button
              variant="secondary"
              onClick={handleAIChat}
              disabled={!messageInput.trim() || isLoading}
            >
              {isLoading ? "..." : "AI"}
            </Button>
          </div>
          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
            <span>Enterで送信</span>
            <span>Shift+Enterで改行</span>
            <span>AIボタンでアシスタントに質問</span>
          </div>
        </div>
      </div>
    </div>
  );
}
