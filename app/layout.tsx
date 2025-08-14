import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "react-hot-toast";
import type { Metadata } from "next";
import QueryProvider from "@/utils/providers/QueryProvider";

export const metadata: Metadata = {
  title: "README Generator - AI-Powered Documentation",
  description:
    "Generate professional README files for your GitHub repositories with AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
      }}
    >
      <html lang="en">
        <body className="bg-black text-white antialiased">
          <QueryProvider>{children}</QueryProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1f2937",
                color: "#fff",
                border: "1px solid #374151",
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
