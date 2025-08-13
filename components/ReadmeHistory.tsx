"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { deleteReadme } from "@/actions/readme";
import toast from "react-hot-toast";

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

interface ReadmeHistoryProps {
  readmes: Readme[];
  onReadmeSelect?: (readme: Readme) => void;
}

export function ReadmeHistory({ readmes, onReadmeSelect }: ReadmeHistoryProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (readmeId: string) => {
    if (!confirm("Are you sure you want to delete this README?")) return;

    setDeletingId(readmeId);
    try {
      await deleteReadme(readmeId);
      toast.success("README deleted successfully!");
      // The page will revalidate automatically due to revalidatePath in the server action
    } catch (error) {
      toast.error("Failed to delete README");
      console.error("Delete error:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("README copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  if (readmes.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📝</div>
        <h3 className="text-xl font-semibold text-white mb-2">
          No READMEs yet
        </h3>
        <p className="text-gray-400 mb-6">
          Generate your first README to get started
        </p>
        <Button
          onClick={() => (window.location.href = "/dashboard")}
          className="bg-white text-black hover:bg-gray-100"
        >
          Generate README
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {readmes.map((readme) => (
        <Card
          key={readme.id}
          className="hover:border-gray-600 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="font-semibold text-white">{readme.repoName}</h3>
                {readme.isLatest && (
                  <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
                    Latest
                  </span>
                )}
              </div>

              <p className="text-gray-400 text-sm mb-2">
                {readme.repoOwner}/{readme.repoName}
              </p>
              <p className="text-gray-500 text-xs">
                Created {new Date(readme.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center space-x-2 ml-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(readme.content)}
              >
                Copy
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onReadmeSelect?.(readme)}
              >
                View
              </Button>

              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(readme.id)}
                disabled={deletingId === readme.id}
              >
                {deletingId === readme.id ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>

          <div className="mt-4 p-3 bg-gray-800 rounded-lg">
            <pre className="text-xs text-gray-300 whitespace-pre-wrap line-clamp-3">
              {readme.content.substring(0, 200)}...
            </pre>
          </div>
        </Card>
      ))}
    </div>
  );
}
