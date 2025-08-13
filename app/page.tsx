import { redirect } from "next/navigation";

import { auth } from "@clerk/nextjs/server";
import { LandingHero } from "@/components/LandingHero";

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    redirect("/generate");
  }

  return <LandingHero />;
}
