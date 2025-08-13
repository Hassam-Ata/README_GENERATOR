"use client";

import { useEffect, useState } from "react";
import { Progress } from "./ui/progress";
import { getTokenUsage } from "@/actions/tokens";

interface TokenData {
  used: number;
  limit: number;
  canGenerate: boolean;
}

export function TokenCounter() {
  const [tokenData, setTokenData] = useState<TokenData>({
    used: 0,
    limit: 10,
    canGenerate: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTokens() {
      try {
        const data = await getTokenUsage();
        setTokenData(data);
      } catch (error) {
        console.error("Error fetching tokens:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTokens();
  }, []);

  if (loading) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 animate-pulse">
        <div className="h-4 bg-gray-700 rounded mb-2"></div>
        <div className="h-2 bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-medium text-gray-300">Monthly Usage</span>
        <span className="text-sm text-gray-400">
          {tokenData.used}/{tokenData.limit} generations
        </span>
      </div>

      <Progress value={tokenData.used} max={tokenData.limit} />

      {!tokenData.canGenerate && (
        <p className="text-red-400 text-xs mt-2">
          Limit reached. Resets next month or upgrade for more generations.
        </p>
      )}
    </div>
  );
}
