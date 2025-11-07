# STUDYing Tech Chat App

学習者向けのリアルタイムチャットアプリケーション

![STUDYing Tech Chat App](https://img.shields.io/badge/Status-Complete-green)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8)

## 📋 プロジェクト概要

STUDYing Tech Chat App は、プログラミング学習者同士がコミュニケーションを取りながら学習できるチャットアプリケーションです。学習レベルに応じた機能や AI 質問応答機能を備えています。

## ✨ 主要機能

- 🔐 **ユーザー認証**: Supabase Auth 対応
- 💬 **リアルタイムチャット**: チャンネルベースのメッセージング
- 🏷️ **学習レベル表示**: 初心者・中級者・上級者バッジ
- 🤖 **AI 質問応答**: OpenAI GPT-3.5 による学習サポート
- 📱 **レスポンシブデザイン**: モバイル・デスクトップ対応
- 🎨 **モダン UI**: Tailwind CSS + 自作 UI コンポーネント

## 🛠️ 技術スタック

### フロントエンド

- **Next.js 16** - React フレームワーク
- **TypeScript** - 型安全な開発
- **Tailwind CSS** - ユーティリティファースト CSS
- **Zustand** - 軽量状態管理

### バックエンド

- **Next.js API Routes** - サーバーサイド API
- **Prisma** - TypeScript ORM
- **Supabase** - BaaS (認証・データベース)
- **OpenAI API** - AI 機能

### データベース

- **PostgreSQL** - リレーショナルデータベース

## 🚀 Getting Started

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database
DATABASE_URL=your_postgresql_url

# OpenAI API (オプション)
OPENAI_API_KEY=your_openai_api_key
```

### 3. 開発サーバー起動

```bash
npm run dev
```

アプリケーションは [http://localhost:3000](http://localhost:3000) で起動します。

## 📁 プロジェクト構造

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # 認証API
│   │   ├── channels/      # チャンネル管理API
│   │   └── ai/           # AI機能API
│   ├── globals.css        # グローバルスタイル
│   ├── layout.tsx         # ルートレイアウト
│   └── page.tsx          # ホームページ
├── components/            # Reactコンポーネント
│   ├── ui/               # 基本UIコンポーネント
│   ├── auth/             # 認証関連コンポーネント
│   ├── channels/         # チャンネル関連コンポーネント
│   └── messages/         # メッセージ関連コンポーネント
├── lib/                   # ユーティリティ
│   ├── prisma.ts         # Prismaクライアント
│   ├── supabase.ts       # Supabaseクライアント
│   └── api.ts            # API共通ロジック
├── stores/               # 状態管理 (Zustand)
│   ├── authStore.ts      # 認証状態
│   ├── channelStore.ts   # チャンネル状態
│   └── messageStore.ts   # メッセージ状態
└── types/                # TypeScript型定義
    └── index.ts
```

## 🧪 テスト

```bash
# 単体テスト実行
npm test

# テスト監視モード
npm run test:watch

# カバレッジ確認
npm run test:coverage
```

## 📦 ビルド・デプロイ

```bash
# プロダクションビルド
npm run build

# 本番サーバー起動
npm start
```

## 📚 学習成果

このプロジェクトを通じて以下のスキルを習得：

- **フルスタック開発**: Next.js による包括的な Web 開発
- **TypeScript**: 型安全なアプリケーション開発
- **データベース設計**: Prisma ORM と PostgreSQL
- **認証システム**: Supabase Auth の実装
- **API 設計**: RESTful API とエラーハンドリング
- **AI 統合**: OpenAI API による機能拡張
- **状態管理**: Zustand による効率的な状態管理
- **テスト**: Jest による単体テスト
- **デプロイ**: Vercel による本番環境構築

---

**STUDYing Tech Chat App** - プログラミング学習を加速するチャットプラットフォーム 🚀

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
