"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Readme } from "@/lib/generated/prisma";

import { getUserReadmes } from "@/actions/readme";
import { ReadmeEditor } from "@/components/ReadmeEditor";
import { ReadmeHistory } from "@/components/ReadmeHistory";

export default function MyReadmesPage() {
  const [selectedReadme, setSelectedReadme] = useState<Readme | null>(null);

  // Query for fetching user's READMEs
  const {
    data: readmes = [],
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["user-readmes"],
    queryFn: getUserReadmes,
    staleTime: 1000 * 60 * 2, // Consider data fresh for 2 minutes
    retry: 1,
  });

  const handleReadmeSelect = (readme: Readme) => {
    setSelectedReadme(readme);
  };

  const handleBackToList = () => {
    setSelectedReadme(null);
    // Refetch readmes to get fresh data instead of page reload
    refetch();
  };

  const handleSave = () => {
    // Refetch readmes after save
    refetch();
    setSelectedReadme(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading READMEs</div>
          <button
            onClick={() => refetch()}
            className="bg-white text-black px-4 py-2 rounded hover:bg-gray-100"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My READMEs</h1>
          <p className="text-gray-400">
            View and manage all your generated READMEs
          </p>
        </div>

        {selectedReadme && (
          <button
            onClick={handleBackToList}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ← Back to list
          </button>
        )}
      </div>

      {selectedReadme ? (
        <ReadmeEditor
          content={selectedReadme.content}
          repoData={{
            name: selectedReadme.repoName,
            owner: selectedReadme.repoOwner,
            url: selectedReadme.repoUrl,
          }}
          onSave={handleSave}
        />
      ) : (
        <ReadmeHistory readmes={readmes} onReadmeSelect={handleReadmeSelect} />
      )}
    </div>
  );
}
