import { redirect } from "next/navigation";

import { auth } from "@clerk/nextjs/server";

import { Button } from "@/components/ui/button";
import { SignInButton } from "@clerk/nextjs";
import { Spotlight } from "@/components/ui/Spotlight";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    redirect("/generate");
  }

  return (
    <div className="relative flex h-[40rem] w-full overflow-hidden rounded-md bg-black/[0.96] antialiased md:items-center md:justify-center">
      <div
        className={cn(
          "pointer-events-none absolute inset-0 [background-size:40px_40px] select-none",
          "[background-image:linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)]"
        )}
      />

      <Spotlight
        className="-top-40 left-0 md:-top-20 md:left-60"
        fill="white"
      />
      <div className="relative z-10 mx-auto w-full max-w-7xl p-4 pt-20 md:pt-0">
        <h1 className="bg-opacity-50 bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-center text-4xl font-bold text-transparent md:text-7xl">
          README GENERATOR
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-base font-normal text-neutral-300">
          Transform your GitHub repositories into professional documentation
          with AI-powered README generation.
        </p>

        {/* Centered Get Started Button */}
        <div className="flex justify-center mt-8">
          <SignInButton>
            <Button
              size="lg"
              className="text-lg px-8 py-4 hover:scale-105 transition-transform bg-gradient-to-b from-neutral-50 to-neutral-400 text-black font-semibold hover:from-neutral-100 hover:to-neutral-500 border-0 shadow-lg shadow-neutral-500/25"
            >
              Get Started
            </Button>
          </SignInButton>
        </div>

        {/* Modern Feature Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Lightning Fast Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-neutral-400/50 transition-all duration-300 hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-br from-neutral-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-neutral-50 to-neutral-400 flex items-center justify-center mb-4 shadow-lg shadow-neutral-500/25">
                <svg
                  className="w-6 h-6 text-black"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2 group-hover:text-neutral-300 transition-colors">
                Lightning Fast
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Generate professional READMEs in seconds with intelligent AI
                analysis of your codebase
              </p>
            </div>
          </div>

          {/* Context Aware Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-neutral-400/50 transition-all duration-300 hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-br from-neutral-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-neutral-50 to-neutral-400 flex items-center justify-center mb-4 shadow-lg shadow-neutral-500/25">
                <svg
                  className="w-6 h-6 text-black"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2 group-hover:text-neutral-300 transition-colors">
                Context Aware
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Deep analysis of your code structure, dependencies, and project
                architecture for accurate docs
              </p>
            </div>
          </div>

          {/* Fully Editable Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/80 to-gray-800/40 backdrop-blur-sm border border-gray-700/50 hover:border-neutral-400/50 transition-all duration-300 hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-br from-neutral-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-neutral-50 to-neutral-400 flex items-center justify-center mb-4 shadow-lg shadow-neutral-500/25">
                <svg
                  className="w-6 h-6 text-black"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2 group-hover:text-neutral-300 transition-colors">
                Fully Editable
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Complete control with real-time editing, version management, and
                export options
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
