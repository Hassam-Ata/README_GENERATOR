"use server";

import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { fetchRepoData, parseGitHubUrl } from "@/lib/github";
import { saveReadme } from "./readme";

// Configure axios with default timeout
axios.defaults.timeout = 30000; // 30 seconds

function cleanMarkdownContent(content: string) {
  let cleaned = content.trim();

  // Remove markdown code blocks if present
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

    // Fetch repository data
    console.log("Fetching repository data...");
    const repoData = await fetchRepoData(parsed.owner, parsed.repo);

    // Initialize Gemini AI
    console.log("Generating README with AI...");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4000,
      },
    });

    // Build dependencies and scripts info
    const dependenciesInfo = repoData.packageJson?.dependencies
      ? Object.keys(repoData.packageJson.dependencies).slice(0, 8).join(", ")
      : "";

    const scriptsInfo = repoData.packageJson?.scripts
      ? Object.keys(repoData.packageJson.scripts).slice(0, 5).join(", ")
      : "";

    // Create prompt for README generation
    const prompt = `Generate a professional README.md for this GitHub repository:

REPOSITORY: ${repoData.name}
DESCRIPTION: ${repoData.description || "No description"}
LANGUAGE: ${repoData.language || "Not specified"}
STARS: ${repoData.stars} | FORKS: ${repoData.forks}
TOPICS: ${repoData.topics.slice(0, 5).join(", ")}

KEY FILES: ${repoData.fileStructure.slice(0, 10).join(", ")}

${dependenciesInfo ? `DEPENDENCIES: ${dependenciesInfo}` : ""}
${scriptsInfo ? `SCRIPTS: ${scriptsInfo}` : ""}

Generate a comprehensive README with:
1. Title & Description
2. Tech Stack (based on actual dependencies)
3. Installation & Usage
4. Features (inferred from structure)
5. Contributing section

Use proper Markdown. Be concise but professional.`;

    // Generate README content
    const result = await model.generateContent(prompt);
    const rawContent = result.response.text();

    if (!rawContent?.trim()) {
      throw new Error("AI generated empty content");
    }

    const generatedReadme = cleanMarkdownContent(rawContent);

    // Save README to database
    console.log("Saving README to database...");
    const savedReadme = await saveReadme({
      title: `${repoData.name} - README`,
      content: generatedReadme,
      repoUrl: repoUrl,
      repoName: repoData.name,
      repoOwner: parsed.owner,
    });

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
  } catch (error: any) {
    console.error("Error generating README:", error);

    // Handle specific error types
    const errorMessage = error.message;

    if (
      errorMessage.includes("timeout") ||
      errorMessage.includes("ECONNABORTED")
    ) {
      throw new Error(
        "Request timed out. Please try again with a smaller repository."
      );
    }

    if (errorMessage.includes("API key")) {
      throw new Error(
        "AI service configuration error. Please contact support."
      );
    }

    if (errorMessage.includes("not found")) {
      throw new Error("Repository not found or is private.");
    }

    throw new Error(
      errorMessage || "Failed to generate README. Please try again."
    );
  }
}

export default generateReadme;
