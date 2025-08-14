"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-gray-800 bg-black/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            href="/dashboard"
            className="text-2xl font-bold bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-transparent"
          >
            README
          </Link>

          <div className="flex items-center space-x-8">
            <Link
              href="/generate"
              className={clsx(
                "text-sm font-medium transition-colors",
                pathname === "/generate"
                  ? "text-white"
                  : "text-gray-400 hover:text-white"
              )}
            >
              Generate
            </Link>
            <Link
              href="/my-readmes"
              className={clsx(
                "text-sm font-medium transition-colors",
                pathname === "/my-readmes"
                  ? "text-white"
                  : "text-gray-400 hover:text-white"
              )}
            >
              My READMEs
            </Link>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                },
              }}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
