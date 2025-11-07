"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { Channel, LearningLevel } from "@/types";

interface CreateChannelData {
	name: string;
	description?: string;
	category?: string;
	learningLevel?: LearningLevel;
	isQuestionOnly: boolean;
}

interface ChannelFilters {
	learningLevel?: LearningLevel | null;
	category?: string | null;
	search?: string;
}

interface PaginationInfo {
	page: number;
	limit: number;
	total: number;
	hasNext: boolean;
	hasPrev: boolean;
}

interface ChannelState {
	// State
	channels: Channel[];
	currentChannel: Channel | null;
	isLoading: boolean;
	error: string | null;
	filters: ChannelFilters;
	pagination: PaginationInfo;

	// Actions
	fetchChannels: (filters?: ChannelFilters, page?: number) => Promise<void>;
	setCurrentChannel: (channelId: string) => Promise<void>;
	createChannel: (data: CreateChannelData) => Promise<void>;
	joinChannel: (channelId: string) => Promise<void>;
	leaveChannel: (channelId: string) => Promise<void>;
	updateFilters: (filters: Partial<ChannelFilters>) => void;
	clearFilters: () => void;
	clearError: () => void;
	clearChannels: () => void;
}

export const useChannelStore = create<ChannelState>()(
	devtools(
		(set, get) => ({
			// Initial state
			channels: [],
			currentChannel: null,
			isLoading: false,
			error: null,
			filters: {},
			pagination: {
				page: 1,
				limit: 20,
				total: 0,
				hasNext: false,
				hasPrev: false,
			},

			// Fetch channels
			fetchChannels: async (filters?: ChannelFilters, page = 1) => {
				set(
					{ isLoading: true, error: null },
					false,
					"channel/fetchChannels/start",
				);

				try {
					const currentFilters = filters || get().filters;
					const searchParams = new URLSearchParams({
						page: page.toString(),
						limit: "20",
					});

					if (currentFilters.learningLevel) {
						searchParams.append("level", currentFilters.learningLevel);
					}
					if (currentFilters.category) {
						searchParams.append("category", currentFilters.category);
					}
					if (currentFilters.search) {
						searchParams.append("search", currentFilters.search);
					}

					const response = await fetch(
						`/api/channels?${searchParams.toString()}`,
					);
					const result = await response.json();

					if (!response.ok) {
						throw new Error(
							result.error || "チャンネル一覧の取得に失敗しました",
						);
					}

					set(
						{
							channels: result.data.channels,
							pagination: result.data.pagination,
							filters: currentFilters,
							isLoading: false,
							error: null,
						},
						false,
						"channel/fetchChannels/success",
					);
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "チャンネル一覧の取得に失敗しました";
					set(
						{ isLoading: false, error: errorMessage },
						false,
						"channel/fetchChannels/error",
					);
					throw error;
				}
			},

			// Set current channel
			setCurrentChannel: async (channelId: string) => {
				set(
					{ isLoading: true, error: null },
					false,
					"channel/setCurrentChannel/start",
				);

				try {
					// まず既存のchannelsから探す
					const { channels } = get();
					let channel = channels.find((c) => c.id === channelId);

					// 見つからない場合はAPIから取得
					if (!channel) {
						const response = await fetch(`/api/channels/${channelId}`);
						const result = await response.json();

						if (!response.ok) {
							throw new Error(result.error || "チャンネルの取得に失敗しました");
						}

						channel = result.data;
					}

					set(
						{ currentChannel: channel, isLoading: false, error: null },
						false,
						"channel/setCurrentChannel/success",
					);
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "チャンネルの取得に失敗しました";
					set(
						{ currentChannel: null, isLoading: false, error: errorMessage },
						false,
						"channel/setCurrentChannel/error",
					);
					throw error;
				}
			},

			// Create channel
			createChannel: async (data: CreateChannelData) => {
				set(
					{ isLoading: true, error: null },
					false,
					"channel/createChannel/start",
				);

				try {
					const response = await fetch("/api/channels", {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify(data),
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "チャンネル作成に失敗しました");
					}

					const newChannel = result.data;

					set(
						(state) => ({
							channels: [newChannel, ...state.channels],
							currentChannel: newChannel,
							isLoading: false,
							error: null,
						}),
						false,
						"channel/createChannel/success",
					);

					return newChannel;
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "チャンネル作成に失敗しました";
					set(
						{ isLoading: false, error: errorMessage },
						false,
						"channel/createChannel/error",
					);
					throw error;
				}
			},

			// Join channel
			joinChannel: async (channelId: string) => {
				set(
					{ isLoading: true, error: null },
					false,
					"channel/joinChannel/start",
				);

				try {
					const response = await fetch(`/api/channels/${channelId}/join`, {
						method: "POST",
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "チャンネル参加に失敗しました");
					}

					// チャンネル一覧を更新
					const { channels } = get();
					const updatedChannels = channels.map((channel) =>
						channel.id === channelId
							? {
									...channel,
									_count: {
										...channel._count,
										members: (channel._count?.members || 0) + 1,
										messages: channel._count?.messages || 0,
									},
								}
							: channel,
					);

					set(
						{ channels: updatedChannels, isLoading: false, error: null },
						false,
						"channel/joinChannel/success",
					);
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "チャンネル参加に失敗しました";
					set(
						{ isLoading: false, error: errorMessage },
						false,
						"channel/joinChannel/error",
					);
					throw error;
				}
			},

			// Leave channel
			leaveChannel: async (channelId: string) => {
				set(
					{ isLoading: true, error: null },
					false,
					"channel/leaveChannel/start",
				);

				try {
					const response = await fetch(`/api/channels/${channelId}/leave`, {
						method: "POST",
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "チャンネル退出に失敗しました");
					}

					const { channels, currentChannel } = get();
					const updatedChannels = channels.map((channel) =>
						channel.id === channelId
							? {
									...channel,
									_count: {
										...channel._count,
										members: Math.max((channel._count?.members || 1) - 1, 0),
										messages: channel._count?.messages || 0,
									},
								}
							: channel,
					);

					set(
						{
							channels: updatedChannels,
							currentChannel:
								currentChannel?.id === channelId ? null : currentChannel,
							isLoading: false,
							error: null,
						},
						false,
						"channel/leaveChannel/success",
					);
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "チャンネル退出に失敗しました";
					set(
						{ isLoading: false, error: errorMessage },
						false,
						"channel/leaveChannel/error",
					);
					throw error;
				}
			},

			// Update filters
			updateFilters: (filters: Partial<ChannelFilters>) => {
				set(
					(state) => ({
						filters: { ...state.filters, ...filters },
					}),
					false,
					"channel/updateFilters",
				);
			},

			// Clear filters
			clearFilters: () => {
				set({ filters: {} }, false, "channel/clearFilters");
			},

			// Clear error
			clearError: () => {
				set({ error: null }, false, "channel/clearError");
			},

			// Clear channels (for logout)
			clearChannels: () => {
				set(
					{
						channels: [],
						currentChannel: null,
						filters: {},
						pagination: {
							page: 1,
							limit: 20,
							total: 0,
							hasNext: false,
							hasPrev: false,
						},
					},
					false,
					"channel/clearChannels",
				);
			},
		}),
		{ name: "channel-store" },
	),
);
