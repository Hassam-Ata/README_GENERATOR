"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

const FREE_LIMIT = 1000;

export async function getTokenUsage() {
  const { userId } = await auth();
  if (!userId) return { used: 0, limit: FREE_LIMIT, canGenerate: false };

  try {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) return { used: 0, limit: FREE_LIMIT, canGenerate: false };

    // Check if month has reset
    const now = new Date();
    const resetDate = new Date(user.resetDate);

    if (
      now.getMonth() !== resetDate.getMonth() ||
      now.getFullYear() !== resetDate.getFullYear()
    ) {
      // Reset for new month
      await prisma.user.update({
        where: { clerkId: userId },
        data: {
          tokensUsed: 0,
          resetDate: now,
        },
      });
      return { used: 0, limit: FREE_LIMIT, canGenerate: true };
    }

    const canGenerate = user.tokensUsed < FREE_LIMIT;
    return {
      used: user.tokensUsed,
      limit: FREE_LIMIT,
      canGenerate,
    };
  } catch (error) {
    return { used: 0, limit: FREE_LIMIT, canGenerate: false };
  }
}

export async function useToken() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    await prisma.user.update({
      where: { clerkId: userId },
      data: {
        tokensUsed: {
          increment: 1,
        },
      },
    });
    return { success: true };
  } catch (error) {
    throw new Error("Failed to update token usage");
  }
}
