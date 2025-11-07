import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  getPaginationParams,
  getQueryParam,
  withErrorHandler,
} from "@/lib/api";
import { LearningLevel } from "@/types";

// チャンネル一覧取得
export const GET = withErrorHandler(async (request: NextRequest) => {
  const { page, limit, skip, take } = getPaginationParams(request);
  const levelFilter = getQueryParam(request, "level");
  const categoryFilter = getQueryParam(request, "category");

  const whereConditions = [];

  if (
    levelFilter &&
    Object.values(LearningLevel).includes(levelFilter as LearningLevel)
  ) {
    whereConditions.push({ learningLevel: levelFilter as LearningLevel });
  }

  if (categoryFilter) {
    whereConditions.push({ category: categoryFilter });
  }

  // 公開チャンネルのみ
  whereConditions.push({ type: "PUBLIC" });

  const whereClause =
    whereConditions.length > 0 ? { AND: whereConditions } : {};

  const [channels, total] = await Promise.all([
    prisma.channel.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            members: true,
            messages: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
      skip,
      take,
    }),
    prisma.channel.count({
      where: whereClause,
    }),
  ]);

  const hasNext = skip + take < total;
  const hasPrev = page > 1;

  return successResponse({
    channels,
    pagination: {
      page,
      limit,
      total,
      hasNext,
      hasPrev,
    },
  });
});
