"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { LearningLevel, TagCategory } from "@/types";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        // 学習レベル用スタイル
        beginner:
          "border-transparent bg-green-100 text-green-800 hover:bg-green-200",
        intermediate:
          "border-transparent bg-blue-100 text-blue-800 hover:bg-blue-200",
        advanced:
          "border-transparent bg-purple-100 text-purple-800 hover:bg-purple-200",
        // タグカテゴリ用スタイル
        technology:
          "border-transparent bg-orange-100 text-orange-800 hover:bg-orange-200",
        question:
          "border-transparent bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
        level:
          "border-transparent bg-indigo-100 text-indigo-800 hover:bg-indigo-200",
        general:
          "border-transparent bg-gray-100 text-gray-800 hover:bg-gray-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  learningLevel?: LearningLevel;
  tagCategory?: TagCategory;
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    { className, variant, learningLevel, tagCategory, children, ...props },
    ref
  ) => {
    // 学習レベルが指定された場合のvariant自動設定
    if (learningLevel && !variant) {
      const levelVariants = {
        [LearningLevel.BEGINNER]: "beginner" as const,
        [LearningLevel.INTERMEDIATE]: "intermediate" as const,
        [LearningLevel.ADVANCED]: "advanced" as const,
      };
      variant = levelVariants[learningLevel];
    }

    // タグカテゴリが指定された場合のvariant自動設定
    if (tagCategory && !variant) {
      const categoryVariants = {
        [TagCategory.TECHNOLOGY]: "technology" as const,
        [TagCategory.QUESTION]: "question" as const,
        [TagCategory.LEVEL]: "level" as const,
        [TagCategory.GENERAL]: "general" as const,
      };
      variant = categoryVariants[tagCategory];
    }

    return (
      <div
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Badge.displayName = "Badge";

// 学習レベル表示用の便利なコンポーネント
interface LearningLevelBadgeProps {
  level: LearningLevel;
  className?: string;
}

export const LearningLevelBadge = ({
  level,
  className,
}: LearningLevelBadgeProps) => {
  const levelText = {
    [LearningLevel.BEGINNER]: "初心者",
    [LearningLevel.INTERMEDIATE]: "中級者",
    [LearningLevel.ADVANCED]: "上級者",
  };

  return (
    <Badge learningLevel={level} className={className}>
      {levelText[level]}
    </Badge>
  );
};

export { Badge, badgeVariants };
