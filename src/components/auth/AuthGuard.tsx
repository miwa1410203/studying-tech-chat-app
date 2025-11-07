"use client";

import { ReactNode } from "react";
import { Card, CardContent } from "../ui/Card";

interface AuthGuardProps {
  children: ReactNode;
  isAuthenticated: boolean;
  isLoading?: boolean;
  fallback?: ReactNode;
}

export const AuthGuard = ({
  children,
  isAuthenticated,
  isLoading = false,
  fallback,
}: AuthGuardProps) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-64">
          <CardContent className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
            <span className="ml-2">読み込み中...</span>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen">
          <Card className="w-96">
            <CardContent className="text-center py-6">
              <p className="text-lg mb-4">ログインが必要です</p>
              <p className="text-sm text-muted-foreground">
                この機能を使用するにはログインしてください
              </p>
            </CardContent>
          </Card>
        </div>
      )
    );
  }

  return <>{children}</>;
};
