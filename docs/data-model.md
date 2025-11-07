# STUDYing Tech Chat App - データモデル設計

## エンティティ関係図（ER 図）

```
User (1) ──── (M) ChannelMember (M) ──── (1) Channel
 │                                          │
 │                                          │
 └──── (1) ──── Message (M) ────────────────┘
 │
 └──── (1) ──── MessageTag (M) ──── (1) Tag
```

## Prisma スキーマ設計

```prisma
// schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ユーザーモデル
model User {
  id            String    @id @default(uuid())
  name          String
  email         String    @unique
  image         String?

  // 学習特化フィールド
  learningLevel LearningLevel @default(BEGINNER)
  techStack     String[]  // ['JavaScript', 'React', 'Node.js']
  githubUrl     String?
  bio           String?

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // リレーション
  messages      Message[]
  channels      ChannelMember[]
  messageTags   MessageTag[]

  @@index([email])
  @@index([learningLevel])
}

// 学習レベル列挙型
enum LearningLevel {
  BEGINNER     // 初心者
  INTERMEDIATE // 中級者
  ADVANCED     // 上級者
}

// チャンネルモデル
model Channel {
  id            String      @id @default(uuid())
  name          String
  description   String?

  // チャンネル種別
  type          ChannelType @default(PUBLIC)
  category      String?     // 'JavaScript', 'Python', '質問', '雑談'

  // 学習特化設定
  learningLevel LearningLevel?  // レベル制限（nullなら制限なし）
  isQuestionOnly Boolean    @default(false)  // 質問専用チャンネル

  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  // リレーション
  messages      Message[]
  members       ChannelMember[]

  @@index([type])
  @@index([category])
  @@index([learningLevel])
}

// チャンネル種別列挙型
enum ChannelType {
  PUBLIC       // パブリック
  PRIVATE      // プライベート
  DM          // ダイレクトメッセージ
  STUDY_ROOM  // 勉強会ルーム
}

// チャンネルメンバー中間テーブル
model ChannelMember {
  id        String      @id @default(uuid())
  role      MemberRole  @default(MEMBER)
  joinedAt  DateTime    @default(now())

  // 外部キー
  userId    String
  user      User        @relation(fields: [userId], references: [id], onDelete: Cascade)

  channelId String
  channel   Channel     @relation(fields: [channelId], references: [id], onDelete: Cascade)

  @@unique([userId, channelId])
  @@index([userId])
  @@index([channelId])
}

// メンバー権限列挙型
enum MemberRole {
  ADMIN    // 管理者
  MODERATOR // モデレーター
  MEMBER   // 一般メンバー
}

// メッセージモデル
model Message {
  id            String      @id @default(uuid())
  content       String

  // メッセージ種別
  type          MessageType @default(TEXT)

  // コード共有用フィールド
  codeLanguage  String?     // プログラミング言語
  isCodeSnippet Boolean     @default(false)

  // ファイル共有用フィールド
  fileUrl       String?
  fileName      String?
  fileSize      Int?        // bytes

  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  // 外部キー
  senderId      String
  sender        User        @relation(fields: [senderId], references: [id], onDelete: Cascade)

  channelId     String
  channel       Channel     @relation(fields: [channelId], references: [id], onDelete: Cascade)

  // 返信機能用（自己参照）
  parentId      String?
  parent        Message?    @relation("MessageReplies", fields: [parentId], references: [id])
  replies       Message[]   @relation("MessageReplies")

  // リレーション
  tags          MessageTag[]
  reactions     MessageReaction[]

  @@index([channelId])
  @@index([senderId])
  @@index([createdAt])
  @@index([type])
}

// メッセージ種別列挙型
enum MessageType {
  TEXT         // テキストメッセージ
  CODE         // コードスニペット
  FILE         // ファイル共有
  IMAGE        // 画像
  SYSTEM       // システムメッセージ
}

// タグモデル
model Tag {
  id            String      @id @default(uuid())
  name          String      @unique
  color         String?     // HEXカラーコード
  category      TagCategory @default(GENERAL)
  description   String?

  createdAt     DateTime    @default(now())
  usageCount    Int         @default(0)  // 使用回数

  // リレーション
  messages      MessageTag[]

  @@index([name])
  @@index([category])
  @@index([usageCount])
}

// タグカテゴリ列挙型
enum TagCategory {
  TECHNOLOGY   // 技術分野（JavaScript, Python等）
  QUESTION     // 質問種別（エラー解決, 設計相談等）
  LEVEL        // レベル（初心者向け, 上級者向け等）
  GENERAL      // 一般
}

// メッセージタグ中間テーブル
model MessageTag {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now())

  // 外部キー
  messageId String
  message   Message  @relation(fields: [messageId], references: [id], onDelete: Cascade)

  tagId     String
  tag       Tag      @relation(fields: [tagId], references: [id], onDelete: Cascade)

  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([messageId, tagId])
  @@index([messageId])
  @@index([tagId])
  @@index([userId])
}

// メッセージリアクションモデル
model MessageReaction {
  id        String      @id @default(uuid())
  emoji     String      // '👍', '❤️', '🤔' etc.
  createdAt DateTime    @default(now())

  // 外部キー
  messageId String
  message   Message     @relation(fields: [messageId], references: [id], onDelete: Cascade)

  userId    String
  user      User        @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([messageId, userId, emoji]) // 同じユーザーが同じメッセージに同じ絵文字は1回のみ
  @@index([messageId])
  @@index([userId])
}

// 学習進捗モデル（将来の拡張用）
model LearningProgress {
  id            String   @id @default(uuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  category      String   // 学習カテゴリ
  currentLevel  Int      // 現在のレベル
  experience    Int      // 経験値
  lastActivity  DateTime @default(now())

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([userId, category])
  @@index([userId])
  @@index([category])
}
```

## 設計のポイント

### 1. 学習特化機能

- **LearningLevel**: ユーザーとチャンネルの両方にレベル設定
- **TechStack**: ユーザーの学習分野を配列で管理
- **TagCategory**: 技術分野、質問種別でタグを分類
- **isQuestionOnly**: 質問専用チャンネルのフラグ

### 2. 拡張性の考慮

- **MessageType**: 将来的な機能追加に対応
- **自己参照リレーション**: 返信機能の実装
- **LearningProgress**: 学習進捗機能の基盤

### 3. パフォーマンス最適化

- **適切なインデックス**: 検索頻度の高いフィールドにインデックス
- **usageCount**: タグの人気度を事前計算
- **Cascade 削除**: データ整合性の確保

### 4. セキュリティと整合性

- **Unique 制約**: 重複防止（email, channelMember 等）
- **onDelete Cascade**: 関連データの自動削除
- **外部キー制約**: データ整合性の保証

## 主要なクエリパターン

### ユーザーの参加チャンネル取得

```prisma
const userChannels = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    channels: {
      include: {
        channel: {
          include: {
            _count: {
              select: {
                members: true,
                messages: true
              }
            }
          }
        }
      }
    }
  }
})
```

### チャンネルのメッセージ取得（タグ・リアクション付き）

```prisma
const channelMessages = await prisma.message.findMany({
  where: {
    channelId: channelId,
    type: { in: ['TEXT', 'CODE'] }
  },
  include: {
    sender: {
      select: { id: true, name: true, image: true, learningLevel: true }
    },
    tags: {
      include: {
        tag: true
      }
    },
    reactions: {
      include: {
        user: {
          select: { id: true, name: true }
        }
      }
    },
    parent: {
      include: {
        sender: {
          select: { id: true, name: true }
        }
      }
    }
  },
  orderBy: {
    createdAt: 'asc'
  },
  take: 50
})
```

### タグによるメッセージ検索

```prisma
const taggedMessages = await prisma.message.findMany({
  where: {
    tags: {
      some: {
        tag: {
          name: { in: ['JavaScript', 'エラー解決'] }
        }
      }
    }
  },
  include: {
    sender: true,
    tags: {
      include: { tag: true }
    }
  }
})
```

---

**作成日**: 2025 年 11 月 7 日  
**作成者**: アニマ  
**プロジェクト**: フルスタック Web 開発講座 修了課題

## 📋 進捗状況

- [x] プロジェクト目的・機能定義 (2025/11/7 完了)
- [x] ユーザーストーリー作成 (2025/11/7 完了)
- [x] データモデル設計 (2025/11/7 完了)
- [ ] プロジェクト初期設定・実装開始
