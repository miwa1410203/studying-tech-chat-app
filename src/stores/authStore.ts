"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { LearningLevel, User } from "@/types";

interface SignupData {
	name: string;
	email: string;
	password: string;
	learningLevel: LearningLevel;
	techStack: string[];
}

interface LoginData {
	email: string;
	password: string;
}

interface AuthState {
	// State
	user: User | null;
	isLoading: boolean;
	error: string | null;
	isInitialized: boolean;

	// Actions
	login: (data: LoginData) => Promise<void>;
	signup: (data: SignupData) => Promise<void>;
	logout: () => Promise<void>;
	updateProfile: (data: Partial<User>) => Promise<void>;
	initializeAuth: () => Promise<void>;
	clearError: () => void;
	setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>()(
	devtools(
		(set, get) => ({
			// Initial state
			user: null,
			isLoading: false,
			error: null,
			isInitialized: false,

			// Login action
			login: async (data: LoginData) => {
				set({ isLoading: true, error: null }, false, "auth/login/start");

				try {
					const response = await fetch("/api/auth/login", {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify(data),
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "ログインに失敗しました");
					}

					set(
						{ user: result.data, isLoading: false, error: null },
						false,
						"auth/login/success",
					);

					// ローカルストレージに保存（オプション）
					if (typeof window !== "undefined") {
						localStorage.setItem("auth_user", JSON.stringify(result.data));
					}
				} catch (error) {
					const errorMessage =
						error instanceof Error ? error.message : "ログインに失敗しました";
					set(
						{ isLoading: false, error: errorMessage, user: null },
						false,
						"auth/login/error",
					);
					throw error;
				}
			},

			// Signup action
			signup: async (data: SignupData) => {
				set({ isLoading: true, error: null }, false, "auth/signup/start");

				try {
					const response = await fetch("/api/auth/signup", {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify(data),
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "ユーザー登録に失敗しました");
					}

					set(
						{ user: result.data, isLoading: false, error: null },
						false,
						"auth/signup/success",
					);

					// ローカルストレージに保存
					if (typeof window !== "undefined") {
						localStorage.setItem("auth_user", JSON.stringify(result.data));
					}
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "ユーザー登録に失敗しました";
					set(
						{ isLoading: false, error: errorMessage, user: null },
						false,
						"auth/signup/error",
					);
					throw error;
				}
			},

			// Logout action
			logout: async () => {
				set({ isLoading: true }, false, "auth/logout/start");

				try {
					// APIでセッションを無効化（実装時）
					await fetch("/api/auth/logout", {
						method: "POST",
					});

					set(
						{ user: null, isLoading: false, error: null },
						false,
						"auth/logout/success",
					);

					// ローカルストレージからも削除
					if (typeof window !== "undefined") {
						localStorage.removeItem("auth_user");
					}
				} catch {
					// ログアウトは失敗してもユーザー情報をクリア
					set(
						{ user: null, isLoading: false, error: null },
						false,
						"auth/logout/force",
					);

					if (typeof window !== "undefined") {
						localStorage.removeItem("auth_user");
					}
				}
			},

			// Update profile action
			updateProfile: async (data: Partial<User>) => {
				const { user } = get();
				if (!user) {
					throw new Error("ログインが必要です");
				}

				set(
					{ isLoading: true, error: null },
					false,
					"auth/updateProfile/start",
				);

				try {
					const response = await fetch("/api/auth/profile", {
						method: "PATCH",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify(data),
					});

					const result = await response.json();

					if (!response.ok) {
						throw new Error(result.error || "プロフィール更新に失敗しました");
					}

					const updatedUser = { ...user, ...result.data };
					set(
						{ user: updatedUser, isLoading: false, error: null },
						false,
						"auth/updateProfile/success",
					);

					// ローカルストレージも更新
					if (typeof window !== "undefined") {
						localStorage.setItem("auth_user", JSON.stringify(updatedUser));
					}
				} catch (error) {
					const errorMessage =
						error instanceof Error
							? error.message
							: "プロフィール更新に失敗しました";
					set(
						{ isLoading: false, error: errorMessage },
						false,
						"auth/updateProfile/error",
					);
					throw error;
				}
			},

			// Initialize auth (check localStorage, validate session)
			initializeAuth: async () => {
				if (get().isInitialized) return;

				set({ isLoading: true }, false, "auth/initialize/start");

				try {
					// ローカルストレージからユーザー情報を復元
					if (typeof window !== "undefined") {
						const savedUser = localStorage.getItem("auth_user");
						if (savedUser) {
							// サーバーでセッション確認（実装時）
							const response = await fetch("/api/auth/me");
							if (response.ok) {
								const result = await response.json();
								set(
									{ user: result.data, isLoading: false, isInitialized: true },
									false,
									"auth/initialize/success",
								);
								return;
							}
						}
					}

					// セッションが無効な場合
					set(
						{ user: null, isLoading: false, isInitialized: true },
						false,
						"auth/initialize/no_session",
					);

					if (typeof window !== "undefined") {
						localStorage.removeItem("auth_user");
					}
				} catch {
					set(
						{ user: null, isLoading: false, error: null, isInitialized: true },
						false,
						"auth/initialize/error",
					);
				}
			},

			// Clear error
			clearError: () => {
				set({ error: null }, false, "auth/clearError");
			},

			// Set user (for external updates)
			setUser: (user: User | null) => {
				set({ user }, false, "auth/setUser");

				if (typeof window !== "undefined") {
					if (user) {
						localStorage.setItem("auth_user", JSON.stringify(user));
					} else {
						localStorage.removeItem("auth_user");
					}
				}
			},
		}),
		{ name: "auth-store" },
	),
);
