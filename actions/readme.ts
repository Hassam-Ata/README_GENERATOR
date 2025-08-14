"use server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

// Helper function to get authenticated user
async function getAuthenticatedUser() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Authentication required");
  }

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) {
    throw new Error(
      "User not found. Please ensure your account is properly set up."
    );
  }

  return user;
}

export async function saveReadme(data: {
  title: string;
  content: string;
  repoUrl: string;
  repoName: string;
  repoOwner: string;
}) {
  try {
    const user = await getAuthenticatedUser();

    const readme = await prisma.$transaction(async (tx) => {
      // Mark all previous READMEs as not latest
      await tx.readme.updateMany({
        where: { userId: user.id },
        data: { isLatest: false },
      });

      // Create new README as latest
      return await tx.readme.create({
        data: {
          ...data,
          userId: user.id,
          isLatest: true,
        },
      });
    });

    revalidatePath("/my-readmes");

    return { success: true, readme };
  } catch (error) {
    console.error("Save readme error:", error);

    if (error instanceof Error) {
      throw new Error(error.message);
    }

    throw new Error("Failed to save README. Please try again.");
  }
}

export async function getLatestReadme() {
  try {
    const user = await getAuthenticatedUser();

    return await prisma.readme.findFirst({
      where: {
        userId: user.id,
        isLatest: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Get latest readme error:", error);
    return null;
  }
}

export async function getUserReadmes() {
  try {
    const user = await getAuthenticatedUser();

    return await prisma.readme.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
  } catch (error) {
    console.error("Get user readmes error:", error);
    return [];
  }
}

export async function deleteReadme(readmeId: string) {
  try {
    const user = await getAuthenticatedUser();

    await prisma.readme.delete({
      where: {
        id: readmeId,
        userId: user.id,
      },
    });

    revalidatePath("/my-readmes");

    return { success: true };
  } catch (error) {
    console.error("Delete readme error:", error);

    if (error instanceof Error) {
      throw new Error(error.message);
    }

    throw new Error("Failed to delete README");
  }
}
