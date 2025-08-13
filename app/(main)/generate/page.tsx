"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import generateReadme from "@/actions/generate";
import { getLatestReadme } from "@/actions/readme";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ReadmeEditor } from "@/components/ReadmeEditor";

const DEFAULT_WELCOME_README = `# Welcome to README Generator! 🎉

## What is this?

This is your AI-powered README generator that helps you create professional documentation for your GitHub repositories.

## How it works

1. **Paste your GitHub repository URL** in the input field above
2. **Click Generate** to analyze your repository with AI
3. **Edit and customize** the generated README to your needs
4. **Save** your README to access it anytime from "My READMEs"

## Features

✨ **AI-Powered Analysis** - Analyzes your actual code structure and dependencies  
📝 **Fully Editable** - Edit the generated content to match your needs  
💾 **Save & Manage** - Save your READMEs and access them anytime  
⚡ **Lightning Fast** - Generate professional READMEs in seconds  

## Get Started

Simply paste a GitHub repository URL above and click "Generate README" to see the magic happen!
---
*This is your default README. Generate a new one to replace this content.*
`;

export default function DashboardPage() {
  const [repoUrl, setRepoUrl] = useState("");
  const queryClient = useQueryClient();

  // Query for fetching the latest README
  const {
    data: latestReadmeData,
    isLoading: initialLoading,
    error,
  } = useQuery({
    queryKey: ["latest-readme"],
    queryFn: getLatestReadme,
  });

  // Mutation for generating README
  const generateReadmeMutation = useMutation({
    mutationFn: (url: string) => generateReadme(url),
    onSuccess: async (data) => {
      console.log("✅ README generated successfully:", data);

      // Invalidate and immediately refetch to get fresh data from database
      await queryClient.invalidateQueries({ queryKey: ["latest-readme"] });

      toast.success("README generated successfully!");
      setRepoUrl(""); // Clear the input after successful generation
    },
    onError: (error) => {
      console.error("❌ README generation failed:", error);
      toast.error(error instanceof Error ? error.message : "An error occurred");
    },
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!repoUrl.trim()) {
      toast.error("Please enter a GitHub repository URL");
      return;
    }

    // Validate GitHub URL format
    const githubUrlPattern = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/;
    if (!githubUrlPattern.test(repoUrl.trim())) {
      toast.error("Please enter a valid GitHub repository URL");
      return;
    }

    generateReadmeMutation.mutate(repoUrl.trim());
  };

  // No need for handleSave anymore - ReadmeEditor handles it with React Query

  // Determine what to display
  const readme = latestReadmeData?.content || DEFAULT_WELCOME_README;
  const repoData = latestReadmeData
    ? {
        name: latestReadmeData.repoName,
        owner: latestReadmeData.repoOwner,
        url: latestReadmeData.repoUrl,
      }
    : undefined;

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    console.error("Error fetching latest README:", error);
    // Still show the UI with default content if there's an error
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Generate README</h1>
        <p className="text-gray-400">
          Paste the link fo your github repository.Please Ensure the repository
          is Public
        </p>
      </div>

      <Card>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label
              htmlFor="repo-url"
              className="block text-sm font-medium text-gray-300 mb-2"
            >
              GitHub Repository URL
            </label>
            <Input
              id="repo-url"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              disabled={generateReadmeMutation.isPending}
              className="text-white"
            />
          </div>

          <Button
            type="submit"
            disabled={generateReadmeMutation.isPending}
            className="w-full bg-white text-black hover:bg-gray-100 disabled:bg-gray-600"
          >
            {generateReadmeMutation.isPending
              ? "Analyzing Repository..."
              : "Generate README"}
          </Button>
        </form>
      </Card>

      <ReadmeEditor content={readme} repoData={repoData} />
    </div>
  );
}
