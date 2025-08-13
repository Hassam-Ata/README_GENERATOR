"use client";

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { saveReadme } from "@/actions/readme";
import toast from "react-hot-toast";

interface ReadmeEditorProps {
  content: string;
  repoData?: {
    name: string;
    owner: string;
    description?: string;
    url: string;
  };
  onSave?: () => void;
}

export function ReadmeEditor({ content, repoData, onSave }: ReadmeEditorProps) {
  const [editedContent, setEditedContent] = useState(content);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("preview");
  const queryClient = useQueryClient();

  // Update editedContent when content prop changes
  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  // Mutation for saving README
  const saveReadmeMutation = useMutation({
    mutationFn: (data: {
      title: string;
      content: string;
      repoUrl: string;
      repoName: string;
      repoOwner: string;
    }) => saveReadme(data),
    onSuccess: async () => {
      // Invalidate and refetch the latest readme query
      await queryClient.invalidateQueries({ queryKey: ["latest-readme"] });
      toast.success("README saved successfully!");
      onSave?.();
    },
    onError: (error) => {
      toast.error("Failed to save README");
      console.error("Save error:", error);
    },
  });

  const handleSave = async () => {
    if (!repoData) {
      toast.error("No repository data available");
      return;
    }

    saveReadmeMutation.mutate({
      title: `${repoData.name} README`,
      content: editedContent,
      repoUrl: repoData.url,
      repoName: repoData.name,
      repoOwner: repoData.owner,
    });
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(editedContent);
      toast.success("README copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const downloadReadme = () => {
    const blob = new Blob([editedContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${repoData?.name || "README"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <h3 className="text-xl font-semibold text-white">
            {repoData ? `${repoData.name} README` : "Generated README"}
          </h3>
          <div className="flex rounded-lg border border-gray-700 overflow-hidden">
            <button
              onClick={() => setActiveTab("preview")}
              className={clsx(
                "px-3 py-1 text-sm font-medium transition-colors",
                activeTab === "preview"
                  ? "bg-white text-black"
                  : "text-gray-400 hover:text-white"
              )}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab("edit")}
              className={clsx(
                "px-3 py-1 text-sm font-medium transition-colors",
                activeTab === "edit"
                  ? "bg-white text-black"
                  : "text-gray-400 hover:text-white"
              )}
            >
              Edit
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={copyToClipboard}>
            Copy
          </Button>
          <Button variant="ghost" size="sm" onClick={downloadReadme}>
            Download
          </Button>
          {repoData && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saveReadmeMutation.isPending}
              className="bg-white text-black hover:bg-gray-100 disabled:bg-gray-600"
            >
              {saveReadmeMutation.isPending ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </div>

      <div className="min-h-[400px]">
        {activeTab === "preview" ? (
          <div className="bg-gray-900 rounded-lg p-6 max-h-96 overflow-y-auto border border-gray-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Custom styling for markdown elements
                h1: ({ children }) => (
                  <h1 className="text-3xl font-bold text-white mb-4 border-b border-gray-700 pb-2">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-2xl font-semibold text-white mb-3 mt-6 border-b border-gray-700 pb-2">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-xl font-semibold text-white mb-2 mt-4">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="text-lg font-semibold text-white mb-2 mt-4">
                    {children}
                  </h4>
                ),
                h5: ({ children }) => (
                  <h5 className="text-base font-semibold text-white mb-2 mt-4">
                    {children}
                  </h5>
                ),
                h6: ({ children }) => (
                  <h6 className="text-sm font-semibold text-white mb-2 mt-4">
                    {children}
                  </h6>
                ),
                p: ({ children }) => (
                  <p className="text-gray-300 mb-4 leading-relaxed">
                    {children}
                  </p>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-white">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-gray-300">{children}</em>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside text-gray-300 mb-4 space-y-1">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside text-gray-300 mb-4 space-y-1">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="text-gray-300">{children}</li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-gray-600 pl-4 italic text-gray-400 my-4">
                    {children}
                  </blockquote>
                ),
                code: ({
                  node,
                  inline,
                  className,
                  children,
                  ...props
                }: any) => {
                  const match = /language-(\w+)/.exec(className || "");
                  return !inline && match ? (
                    <div className="my-4">
                      <SyntaxHighlighter
                        style={vscDarkPlus as any}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code
                      className="bg-gray-800 text-pink-400 px-1 py-0.5 rounded text-sm font-mono"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4">
                    <table className="min-w-full border border-gray-700 rounded-lg">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-gray-800">{children}</thead>
                ),
                tbody: ({ children }) => (
                  <tbody className="bg-gray-900">{children}</tbody>
                ),
                tr: ({ children }) => (
                  <tr className="border-b border-gray-700">{children}</tr>
                ),
                th: ({ children }) => (
                  <th className="px-4 py-2 text-left text-white font-semibold">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="px-4 py-2 text-gray-300">{children}</td>
                ),
                a: ({ href, children }) => (
                  <a
                    href={href}
                    className="text-blue-400 hover:text-blue-300 underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {children}
                  </a>
                ),
                hr: () => <hr className="border-gray-700 my-6" />,
                img: ({ src, alt }) => (
                  <img
                    src={src}
                    alt={alt}
                    className="max-w-full h-auto rounded-lg my-4"
                  />
                ),
              }}
            >
              {editedContent}
            </ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="w-full h-96 bg-gray-800 border border-gray-700 rounded-lg p-4 text-gray-200 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-white"
            placeholder="Edit your README content here..."
          />
        )}
      </div>
    </Card>
  );
}

function clsx(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
