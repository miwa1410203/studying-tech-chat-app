// 学習レベル列挙型
export enum LearningLevel {
  BEGINNER = "BEGINNER", // 初心者
  INTERMEDIATE = "INTERMEDIATE", // 中級者
  ADVANCED = "ADVANCED", // 上級者
}

// チャンネル種別列挙型
export enum ChannelType {
  PUBLIC = "PUBLIC", // パブリック
  PRIVATE = "PRIVATE", // プライベート
  DM = "DM", // ダイレクトメッセージ
  STUDY_ROOM = "STUDY_ROOM", // 勉強会ルーム
}

// メッセージ種別列挙型
export enum MessageType {
  TEXT = "TEXT", // テキストメッセージ
  CODE = "CODE", // コードスニペット
  FILE = "FILE", // ファイル共有
  IMAGE = "IMAGE", // 画像
  SYSTEM = "SYSTEM", // システムメッセージ
}

// メンバー権限列挙型
export enum MemberRole {
  ADMIN = "ADMIN", // 管理者
  MODERATOR = "MODERATOR", // モデレーター
  MEMBER = "MEMBER", // 一般メンバー
}

// タグカテゴリ列挙型
export enum TagCategory {
  TECHNOLOGY = "TECHNOLOGY", // 技術分野
  QUESTION = "QUESTION", // 質問種別
  LEVEL = "LEVEL", // レベル
  GENERAL = "GENERAL", // 一般
}

// ユーザー型
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  learningLevel: LearningLevel;
  techStack: string[];
  githubUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

// チャンネル型
export interface Channel {
  id: string;
  name: string;
  description?: string;
  type: ChannelType;
  category?: string;
  learningLevel?: LearningLevel;
  isQuestionOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
  members: ChannelMember[];
  _count?: {
    members: number;
    messages: number;
  };
}

// チャンネルメンバー型
export interface ChannelMember {
  id: string;
  role: MemberRole;
  joinedAt: Date;
  userId: string;
  user: Pick<User, "id" | "name" | "image" | "learningLevel">;
  channelId: string;
}

// メッセージ型
export interface Message {
  id: string;
  content: string;
  type: MessageType;
  codeLanguage?: string;
  isCodeSnippet: boolean;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  createdAt: Date;
  updatedAt: Date;
  senderId: string;
  sender: Pick<User, "id" | "name" | "image" | "learningLevel">;
  channelId: string;
  parentId?: string;
  parent?: Message;
  replies: Message[];
  tags: MessageTag[];
  reactions: MessageReaction[];
}

// タグ型
export interface Tag {
  id: string;
  name: string;
  color?: string;
  category: TagCategory;
  description?: string;
  createdAt: Date;
  usageCount: number;
}

// メッセージタグ型
export interface MessageTag {
  id: string;
  messageId: string;
  tagId: string;
  tag: Tag;
  userId: string;
  user: Pick<User, "id" | "name">;
  createdAt: Date;
}

// メッセージリアクション型
export interface MessageReaction {
  id: string;
  emoji: string;
  messageId: string;
  userId: string;
  user: Pick<User, "id" | "name">;
  createdAt: Date;
}

// API レスポンス型
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// ページネーション型
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// フォーム関連型
export interface LoginForm {
  email: string;
  password: string;
}

export interface SignupForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  learningLevel: LearningLevel;
  techStack: string[];
}

export interface CreateChannelForm {
  name: string;
  description?: string;
  category?: string;
  learningLevel?: LearningLevel;
  isQuestionOnly: boolean;
}

export interface SendMessageForm {
  content: string;
  type: MessageType;
  codeLanguage?: string;
  parentId?: string;
}

export interface UserProfileForm {
  name: string;
  bio?: string;
  techStack: string[];
  learningLevel: LearningLevel;
  githubUrl?: string;
}

// UI状態管理型
export interface UIState {
  isLoading: boolean;
  error?: string;
  success?: string;
}

export interface ModalState {
  isOpen: boolean;
  data?: any;
}

// Zustand ストア型
export interface AuthStore {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupForm) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

export interface ChannelStore {
  channels: Channel[];
  currentChannel: Channel | null;
  isLoading: boolean;
  error: string | null;
  fetchChannels: () => Promise<void>;
  setCurrentChannel: (channelId: string) => void;
  createChannel: (data: CreateChannelForm) => Promise<void>;
  joinChannel: (channelId: string) => Promise<void>;
  leaveChannel: (channelId: string) => Promise<void>;
  clearError: () => void;
}

export interface MessageStore {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  fetchMessages: (channelId: string) => Promise<void>;
  sendMessage: (channelId: string, data: SendMessageForm) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  clearMessages: () => void;
  clearError: () => void;
}
