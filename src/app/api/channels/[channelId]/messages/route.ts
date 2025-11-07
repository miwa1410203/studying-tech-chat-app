import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  successResponse,
  getPaginationParams,
  withErrorHandlerParams,
  errorResponse,
} from "@/lib/api";

interface RouteContext {
  params: {
    channelId: string;
  };
}

// チャンネルのメッセージ一覧取得
export const GET = withErrorHandlerParams<RouteContext>(
  async (request: NextRequest, context: RouteContext) => {
    const { channelId } = context.params;
    const { page, limit, skip, take } = getPaginationParams(request);

    // チャンネルの存在確認
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
    });

    if (!channel) {
      return errorResponse("チャンネルが見つかりません", 404);
    }
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: {
          channelId,
          parentId: null, // 親メッセージのみ（返信は除く）
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              image: true,
              learningLevel: true,
            },
          },
          replies: {
            include: {
              sender: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  learningLevel: true,
                },
              },
              reactions: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              createdAt: "asc",
            },
          },
          tags: {
            include: {
              tag: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          reactions: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take,
      }),
      prisma.message.count({
        where: {
          channelId,
          parentId: null,
        },
      }),
    ]);

    const hasNext = skip + take < total;
    const hasPrev = page > 1;

    return successResponse({
      messages: messages.reverse(), // 古い順に並び替え
      pagination: {
        page,
        limit,
        total,
        hasNext,
        hasPrev,
      },
    });
  }
);
