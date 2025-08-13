"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { fetchRepoData, parseGitHubUrl } from "@/lib/github";
import { getTokenUsage, useToken } from "./tokens";
import { saveReadme } from "./readme";

// Add timeout wrapper
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
    ),
  ]);
}

function cleanMarkdownContent(content: string): string {
  let cleaned = content.trim();

  if (cleaned.startsWith("```markdown")) {
    cleaned = cleaned.replace(/^```markdown\s*/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "");
  }

  if (cleaned.endsWith("```")) {
    cleaned = cleaned.replace(/\s*```$/, "");
  }

  return cleaned.trim();
}

async function generateReadme(repoUrl: string) {
  try {
    console.log("Starting README generation for:", repoUrl);

    // Validate environment variables
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is not configured");
    }

    // Parse the GitHub URL
    const parsed = parseGitHubUrl(repoUrl);
    if (!parsed) {
      throw new Error(
        "Invalid GitHub URL format. Please use: https://github.com/owner/repo"
      );
    }

    console.log("Fetching repository data...");
    // Fetch repository data with timeout (30 seconds)
    const repoData = await withTimeout(
      fetchRepoData(parsed.owner, parsed.repo),
      30000
    );

    console.log("Generating README with AI...");
    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4000,
      }
    });

    // Create a more concise prompt to avoid token limits
    const prompt = `Generate a professional README.md for this GitHub repository:

REPOSITORY: ${repoData.name}
DESCRIPTION: ${repoData.description || "No description"}
LANGUAGE: ${repoData.language || "Not specified"}
STARS: ${repoData.stars} | FORKS: ${repoData.forks}
TOPICS: ${repoData.topics.slice(0, 5).join(", ")}

KEY FILES: ${repoData.fileStructure.slice(0, 10).join(", ")}

${repoData.packageJson ? `
DEPENDENCIES: ${Object.keys(repoData.packageJson.dependencies || {}).slice(0, 8).join(", ")}
SCRIPTS: ${Object.keys(repoData.packageJson.scripts || {}).slice(0, 5).join(", ")}
` : ""}

Generate a comprehensive README with:
1. Title & Description
2. Tech Stack (based on actual dependencies)
3. Installation & Usage
4. Features (inferred from structure)
5. Contributing section

Use proper Markdown. Be concise but professional.`;

    // Generate content with timeout (60 seconds)
    const result = await withTimeout(
      model.generateContent(prompt),
      60000
    );
    
    const response = result.response;
    const rawContent = response.text();

    if (!rawContent || rawContent.trim().length === 0) {
      throw new Error("AI generated empty content");
    }

    const generatedReadme = cleanMarkdownContent(rawContent);

    console.log("Saving README to database...");
    // Save with timeout (10 seconds)
    const savedReadme = await withTimeout(
      saveReadme({
        title: `${repoData.name} - README`,
        content: generatedReadme,
        repoUrl: repoUrl,
        repoName: repoData.name,
        repoOwner: parsed.owner,
      }),
      10000
    );

    // Use token after success
    await useToken();

    console.log("README generation completed successfully");
    return {
      success: true,
      readme: generatedReadme,
      savedReadme: savedReadme.readme,
      repoData: {
        name: repoData.name,
        owner: parsed.owner,
        description: repoData.description,
        url: repoUrl,
      },
    };
  } catch (error) {
    console.error("Error generating README:", error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('timed out')) {
        throw new Error("Request timed out. Please try again with a smaller repository.");
      }
      if (error.message.includes('API key')) {
        throw new Error("AI service configuration error. Please contact support.");
      }
      if (error.message.includes('not found')) {
        throw new Error("Repository not found or is private.");
      }
      throw new Error(error.message);
    }
    
    throw new Error("Failed to generate README. Please try again.");
  }
}

export default generateReadme;