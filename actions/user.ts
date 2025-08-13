"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function createOrUpdateUser(userData: {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
}) {
  try {
    const user = await prisma.user.upsert({
      where: { clerkId: userData.clerkId },
      update: {
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
      },
      create: userData,
    });
    return { success: true, user };
  } catch (error) {
    return { success: false, error: "Failed to create user" };
  }
}

export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });
    return user;
  } catch (error) {
    return null;
  }
}
