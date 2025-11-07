"use client";

import { HTMLAttributes, forwardRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { LearningLevel } from "@/types";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  learningLevel?: LearningLevel;
  fallback?: string;
  status?: "online" | "offline" | "away";
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      src,
      alt,
      size = "md",
      learningLevel,
      fallback = "?",
      status,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "h-8 w-8 text-xs",
      md: "h-10 w-10 text-sm",
      lg: "h-12 w-12 text-base",
      xl: "h-16 w-16 text-lg",
    };

    const levelBorderClasses = {
      [LearningLevel.BEGINNER]: "ring-2 ring-green-500",
      [LearningLevel.INTERMEDIATE]: "ring-2 ring-blue-500",
      [LearningLevel.ADVANCED]: "ring-2 ring-purple-500",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex shrink-0 overflow-hidden rounded-full",
          sizeClasses[size],
          learningLevel && levelBorderClasses[learningLevel],
          className
        )}
        {...props}
      >
        {src ? (
          <Image
            className="aspect-square h-full w-full object-cover"
            src={src}
            alt={alt || "Avatar"}
            width={64}
            height={64}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted font-medium">
            {fallback}
          </div>
        )}

        {status && (
          <span
            className={cn(
              "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background",
              {
                "bg-green-500": status === "online",
                "bg-gray-400": status === "offline",
                "bg-yellow-500": status === "away",
              }
            )}
          />
        )}
      </div>
    );
  }
);
Avatar.displayName = "Avatar";

export { Avatar };
