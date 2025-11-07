"use client";

import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number; // 0-100
  label?: string;
  showPercentage?: boolean;
  size?: "sm" | "md" | "lg";
  color?: "default" | "green" | "blue" | "purple" | "red";
  className?: string;
}

export const Progress = ({
  value,
  label,
  showPercentage = false,
  size = "md",
  color = "default",
  className,
}: ProgressProps) => {
  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  const colorClasses = {
    default: "bg-primary",
    green: "bg-green-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    red: "bg-red-500",
  };

  const clampedValue = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("w-full", className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-2">
          {label && <span className="text-sm font-medium">{label}</span>}
          {showPercentage && (
            <span className="text-sm text-muted-foreground">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}

      <div
        className={cn(
          "w-full bg-gray-200 rounded-full overflow-hidden",
          sizeClasses[size]
        )}
      >
        <div
          className={cn(
            "h-full transition-all duration-500 ease-out rounded-full",
            colorClasses[color]
          )}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
};

// 学習統計表示用の特化コンポーネント
interface LearningStatsProps {
  totalMessages: number;
  codeSnippets: number;
  questionsAsked: number;
  questionsAnswered: number;
  className?: string;
}

export const LearningStats = ({
  totalMessages,
  codeSnippets,
  questionsAsked,
  questionsAnswered,
  className,
}: LearningStatsProps) => {
  const answerRate =
    questionsAsked > 0 ? (questionsAnswered / questionsAsked) * 100 : 0;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {totalMessages}
          </div>
          <div className="text-sm text-gray-600">総メッセージ数</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {codeSnippets}
          </div>
          <div className="text-sm text-gray-600">コード投稿数</div>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>質問数</span>
            <span>{questionsAsked}</span>
          </div>
          <Progress
            value={Math.min(questionsAsked * 10, 100)}
            color="blue"
            size="sm"
          />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>回答率</span>
            <span>{Math.round(answerRate)}%</span>
          </div>
          <Progress value={answerRate} color="green" size="sm" />
        </div>
      </div>
    </div>
  );
};
