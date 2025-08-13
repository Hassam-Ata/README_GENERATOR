"use client";

import { useEffect, useState } from "react";

import { getUserReadmes } from "@/actions/readme";
import { ReadmeEditor } from "@/components/ReadmeEditor";
import { ReadmeHistory } from "@/components/ReadmeHistory";

interface Readme {
  id: string;
  title: string;
  content: string;
  repoUrl: string;
  repoName: string;
  repoOwner: string;
  createdAt: Date;
  isLatest: boolean;
}

export default function MyReadmesPage() {
  const [readmes, setReadmes] = useState<Readme[]>([]);
  const [selectedReadme, setSelectedReadme] = useState<Readme | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReadmes() {
      try {
        const userReadmes = await getUserReadmes();
        setReadmes(userReadmes);
      } catch (error) {
        console.error("Error loading readmes:", error);
      } finally {
        setLoading(false);
      }
    }

    loadReadmes();
  }, []);

  const handleReadmeSelect = (readme: Readme) => {
    setSelectedReadme(readme);
  };

  const handleBackToList = () => {
    setSelectedReadme(null);
    // Reload readmes to get fresh data
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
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
          onSave={handleBackToList}
        />
      ) : (
        <ReadmeHistory readmes={readmes} onReadmeSelect={handleReadmeSelect} />
      )}
    </div>
  );
}
