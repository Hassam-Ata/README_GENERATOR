"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

// Add timeout wrapper for database operations
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(`Database operation timed out after ${timeoutMs}ms`)
          ),
        timeoutMs
      )
    ),
  ]);
}

export async function saveReadme(data: {
  title: string;
  content: string;
  repoUrl: string;
  repoName: string;
  repoOwner: string;
}) {
  try {
    const { userId } = await auth();
    console.log("🔍 Auth userId:", userId);

    if (!userId) {
      throw new Error("Authentication required");
    }

    // Find user with timeout
    console.log("🔍 Searching for user with clerkId:", userId);
    const user = await withTimeout(
      prisma.user.findUnique({
        where: { clerkId: userId },
      }),
      5000 // 5 second timeout for user lookup
    );

    if (!user) {
      console.error("❌ User not found in database");
      throw new Error(
        "User not found. Please ensure your account is properly set up."
      );
    }

    console.log("✅ User found, proceeding with README creation");

    // Use a transaction for consistency
    const result = await withTimeout(
      prisma.$transaction(async (tx) => {
        // Set all previous readmes to not latest
        await tx.readme.updateMany({
          where: { userId: user.id },
          data: { isLatest: false },
        });

        // Create new readme as latest
        const readme = await tx.readme.create({
          data: {
            ...data,
            userId: user.id,
            isLatest: true,
          },
        });

        return readme;
      }),
      8000 // 8 second timeout for the transaction
    );

    // Revalidate paths after successful save
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/my-readmes");

    return { success: true, readme: result };
  } catch (error) {
    console.error("Save readme error:", error);

    if (error instanceof Error) {
      if (error.message.includes("timed out")) {
        throw new Error("Database operation timed out. Please try again.");
      }
      if (error.message.includes("Authentication")) {
        throw new Error("Please sign in to save READMEs.");
      }
      throw new Error(error.message);
    }

    throw new Error("Failed to save README. Please try again.");
  }
}

export async function getLatestReadme() {
  try {
    const { userId } = await auth();
    if (!userId) return null;

    const user = await withTimeout(
      prisma.user.findUnique({
        where: { clerkId: userId },
      }),
      3000 // 3 second timeout
    );

    if (!user) return null;

    const readme = await withTimeout(
      prisma.readme.findFirst({
        where: {
          userId: user.id,
          isLatest: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      3000 // 3 second timeout
    );

    return readme;
  } catch (error) {
    console.error("Get latest readme error:", error);
    return null; // Return null instead of throwing to avoid breaking the UI
  }
}

export async function getUserReadmes() {
  try {
    const { userId } = await auth();
    if (!userId) return [];

    const user = await withTimeout(
      prisma.user.findUnique({
        where: { clerkId: userId },
      }),
      3000
    );

    if (!user) return [];

    const readmes = await withTimeout(
      prisma.readme.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      5000 // 5 second timeout for multiple records
    );

    return readmes;
  } catch (error) {
    console.error("Get user readmes error:", error);
    return []; // Return empty array instead of throwing
  }
}

export async function deleteReadme(readmeId: string) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Authentication required");

    const user = await withTimeout(
      prisma.user.findUnique({
        where: { clerkId: userId },
      }),
      3000
    );

    if (!user) throw new Error("User not found");

    await withTimeout(
      prisma.readme.delete({
        where: {
          id: readmeId,
          userId: user.id,
        },
      }),
      3000
    );

    revalidatePath("/dashboard/my-readmes");
    return { success: true };
  } catch (error) {
    console.error("Delete readme error:", error);

    if (error instanceof Error) {
      if (error.message.includes("timed out")) {
        throw new Error("Delete operation timed out. Please try again.");
      }
      throw new Error(error.message);
    }

    throw new Error("Failed to delete README");
  }
}
