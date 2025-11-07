"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Message, User } from "@/types";
import { MessageType } from "@/types";

interface SendMessageData {
  content: string;
  type: MessageType;
  codeLanguage?: string;
  parentId?: string;
}

interface MessageFilters {
  type?: MessageType;
  search?: string;
}

interface MessageState {
  // State
  messages: Message[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  currentChannelId: string | null;
  filters: MessageFilters;
  hasMore: boolean;
  isTyping: boolean;
  typingUsers: string[];

  // Actions
  fetchMessages: (channelId: string, page?: number) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  sendMessage: (channelId: string, data: SendMessageData) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  removeReaction: (messageId: string, emoji: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  updateFilters: (filters: Partial<MessageFilters>) => void;
  clearFilters: () => void;
  clearMessages: () => void;
  clearError: () => void;
  setTyping: (isTyping: boolean) => void;
  addTypingUser: (userId: string) => void;
  removeTypingUser: (userId: string) => void;
  addMessageOptimistic: (message: Partial<Message>) => void;
  updateMessage: (messageId: string, updates: Partial<Message>) => void;
}

export const useMessageStore = create<MessageState>()(
  devtools(
    (set, get) => ({
      // Initial state
      messages: [],
      isLoading: false,
      isLoadingMore: false,
      error: null,
      currentChannelId: null,
      filters: {},
      hasMore: false,
      isTyping: false,
      typingUsers: [],

      // Fetch messages
      fetchMessages: async (channelId: string, page = 1) => {
        set(
          { isLoading: true, error: null },
          false,
          "message/fetchMessages/start"
        );

        try {
          const searchParams = new URLSearchParams({
            page: page.toString(),
            limit: "50",
          });

          const { filters } = get();
          if (filters.type) {
            searchParams.append("type", filters.type);
          }
          if (filters.search) {
            searchParams.append("search", filters.search);
          }

          const response = await fetch(
            `/api/channels/${channelId}/messages?${searchParams.toString()}`
          );
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "メッセージの取得に失敗しました");
          }

          const newMessages = result.data.messages || [];

          set(
            {
              messages:
                page === 1 ? newMessages : [...get().messages, ...newMessages],
              currentChannelId: channelId,
              hasMore: result.data.pagination?.hasNext || false,
              isLoading: false,
              error: null,
            },
            false,
            "message/fetchMessages/success"
          );
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "メッセージの取得に失敗しました";
          set(
            { isLoading: false, error: errorMessage },
            false,
            "message/fetchMessages/error"
          );
          throw error;
        }
      },

      // Load more messages
      loadMoreMessages: async () => {
        const { currentChannelId, hasMore, isLoadingMore } = get();

        if (!currentChannelId || !hasMore || isLoadingMore) {
          return;
        }

        set({ isLoadingMore: true }, false, "message/loadMore/start");

        try {
          const currentPage = Math.ceil(get().messages.length / 50) + 1;
          await get().fetchMessages(currentChannelId, currentPage);

          set({ isLoadingMore: false }, false, "message/loadMore/success");
        } catch (error) {
          set({ isLoadingMore: false }, false, "message/loadMore/error");
          throw error;
        }
      },

      // Send message
      sendMessage: async (channelId: string, data: SendMessageData) => {
        try {
          const response = await fetch(`/api/channels/${channelId}/messages`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "メッセージ送信に失敗しました");
          }

          const newMessage = result.data;

          // メッセージを追加
          set(
            (state) => ({
              messages: [...state.messages, newMessage],
              error: null,
            }),
            false,
            "message/sendMessage/success"
          );

          return newMessage;
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "メッセージ送信に失敗しました";
          set({ error: errorMessage }, false, "message/sendMessage/error");
          throw error;
        }
      },

      // Add reaction
      addReaction: async (messageId: string, emoji: string) => {
        try {
          const response = await fetch(`/api/messages/${messageId}/reactions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ emoji }),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "リアクション追加に失敗しました");
          }

          // メッセージのリアクションを更新
          const { messages } = get();
          const updatedMessages = messages.map((message) =>
            message.id === messageId
              ? {
                  ...message,
                  reactions: [...(message.reactions || []), result.data],
                }
              : message
          );

          set(
            { messages: updatedMessages },
            false,
            "message/addReaction/success"
          );
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "リアクション追加に失敗しました";
          set({ error: errorMessage }, false, "message/addReaction/error");
          throw error;
        }
      },

      // Remove reaction
      removeReaction: async (messageId: string, emoji: string) => {
        try {
          const response = await fetch(`/api/messages/${messageId}/reactions`, {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ emoji }),
          });

          if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || "リアクション削除に失敗しました");
          }

          // メッセージのリアクションを更新
          const { messages } = get();
          const updatedMessages = messages.map((message) =>
            message.id === messageId
              ? {
                  ...message,
                  reactions:
                    message.reactions?.filter((r) => r.emoji !== emoji) || [],
                }
              : message
          );

          set(
            { messages: updatedMessages },
            false,
            "message/removeReaction/success"
          );
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "リアクション削除に失敗しました";
          set({ error: errorMessage }, false, "message/removeReaction/error");
          throw error;
        }
      },

      // Delete message
      deleteMessage: async (messageId: string) => {
        try {
          const response = await fetch(`/api/messages/${messageId}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || "メッセージ削除に失敗しました");
          }

          // メッセージを削除
          const { messages } = get();
          const updatedMessages = messages.filter(
            (message) => message.id !== messageId
          );

          set(
            { messages: updatedMessages },
            false,
            "message/deleteMessage/success"
          );
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "メッセージ削除に失敗しました";
          set({ error: errorMessage }, false, "message/deleteMessage/error");
          throw error;
        }
      },

      // Edit message
      editMessage: async (messageId: string, content: string) => {
        try {
          const response = await fetch(`/api/messages/${messageId}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ content }),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "メッセージ編集に失敗しました");
          }

          // メッセージを更新
          const { messages } = get();
          const updatedMessages = messages.map((message) =>
            message.id === messageId ? { ...message, ...result.data } : message
          );

          set(
            { messages: updatedMessages },
            false,
            "message/editMessage/success"
          );
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "メッセージ編集に失敗しました";
          set({ error: errorMessage }, false, "message/editMessage/error");
          throw error;
        }
      },

      // Update filters
      updateFilters: (filters: Partial<MessageFilters>) => {
        set(
          (state) => ({
            filters: { ...state.filters, ...filters },
          }),
          false,
          "message/updateFilters"
        );
      },

      // Clear filters
      clearFilters: () => {
        set({ filters: {} }, false, "message/clearFilters");
      },

      // Clear messages (for channel change or logout)
      clearMessages: () => {
        set(
          {
            messages: [],
            currentChannelId: null,
            hasMore: false,
            filters: {},
            typingUsers: [],
          },
          false,
          "message/clearMessages"
        );
      },

      // Clear error
      clearError: () => {
        set({ error: null }, false, "message/clearError");
      },

      // Set typing status
      setTyping: (isTyping: boolean) => {
        set({ isTyping }, false, "message/setTyping");
      },

      // Add typing user
      addTypingUser: (userId: string) => {
        set(
          (state) => ({
            typingUsers: state.typingUsers.includes(userId)
              ? state.typingUsers
              : [...state.typingUsers, userId],
          }),
          false,
          "message/addTypingUser"
        );
      },

      // Remove typing user
      removeTypingUser: (userId: string) => {
        set(
          (state) => ({
            typingUsers: state.typingUsers.filter((id) => id !== userId),
          }),
          false,
          "message/removeTypingUser"
        );
      },

      // Add optimistic message (for real-time updates)
      addMessageOptimistic: (message: Partial<Message>) => {
        const tempMessage: Message = {
          id: `temp-${Date.now()}`,
          content: message.content || "",
          type: message.type || MessageType.TEXT,
          codeLanguage: message.codeLanguage,
          isCodeSnippet: message.isCodeSnippet || false,
          fileUrl: message.fileUrl,
          fileName: message.fileName,
          fileSize: message.fileSize,
          createdAt: new Date(),
          updatedAt: new Date(),
          senderId: message.senderId || "",
          channelId: message.channelId || "",
          parentId: message.parentId,
          sender:
            message.sender ||
            ({
              id: "",
              name: "送信中...",
              image: "",
              learningLevel: "BEGINNER",
            } as Pick<User, "id" | "name" | "image" | "learningLevel">),
          parent: message.parent,
          replies: [],
          tags: [],
          reactions: [],
        };

        set(
          (state) => ({
            messages: [...state.messages, tempMessage],
          }),
          false,
          "message/addOptimistic"
        );
      },

      // Update message
      updateMessage: (messageId: string, updates: Partial<Message>) => {
        const { messages } = get();
        const updatedMessages = messages.map((message) =>
          message.id === messageId ? { ...message, ...updates } : message
        );

        set({ messages: updatedMessages }, false, "message/updateMessage");
      },
    }),
    { name: "message-store" }
  )
);
