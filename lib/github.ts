interface RepoData {
  name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  readme: string | null;
  packageJson: any;
  fileStructure: string[];
  mainFiles: { [key: string]: string };
}

export async function fetchRepoData(
  owner: string,
  repo: string
): Promise<RepoData> {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error("GitHub token not configured");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github.v3+json",
  };

  try {
    // Get basic repo info
    const repoResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}`,
      { headers }
    );

    if (!repoResponse.ok) {
      throw new Error("Repository not found or not accessible");
    }

    const repoInfo = await repoResponse.json();

    // Get repository contents (root level)
    const contentsResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents`,
      { headers }
    );
    const contents = contentsResponse.ok ? await contentsResponse.json() : [];

    // Get file structure
    const fileStructure = Array.isArray(contents)
      ? contents.map((file: any) => file.name).slice(0, 20)
      : [];

    // Try to get existing README
    let existingReadme = null;
    try {
      const readmeResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/readme`,
        { headers }
      );
      if (readmeResponse.ok) {
        const readmeData = await readmeResponse.json();
        existingReadme = Buffer.from(readmeData.content, "base64").toString(
          "utf-8"
        );
      }
    } catch (error) {
      // No existing README
    }

    // Try to get package.json for Node.js projects
    let packageJson = null;
    try {
      const packageResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/package.json`,
        { headers }
      );
      if (packageResponse.ok) {
        const packageData = await packageResponse.json();
        packageJson = JSON.parse(
          Buffer.from(packageData.content, "base64").toString("utf-8")
        );
      }
    } catch (error) {
      // No package.json
    }

    // Get main code files for context
    const mainFiles: { [key: string]: string } = {};
    const importantFiles = [
      "index.js",
      "index.ts",
      "main.py",
      "app.py",
      "App.js",
      "App.tsx",
      "main.go",
    ];

    for (const fileName of importantFiles) {
      try {
        const fileResponse = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${fileName}`,
          { headers }
        );
        if (fileResponse.ok) {
          const fileData = await fileResponse.json();
          if (fileData.size < 5000) {
            // Only get small files
            mainFiles[fileName] = Buffer.from(
              fileData.content,
              "base64"
            ).toString("utf-8");
            break; // Just get one main file for context
          }
        }
      } catch (error) {
        // File doesn't exist
      }
    }

    return {
      name: repoInfo.name,
      description: repoInfo.description,
      language: repoInfo.language,
      topics: repoInfo.topics || [],
      stars: repoInfo.stargazers_count,
      forks: repoInfo.forks_count,
      readme: existingReadme,
      packageJson,
      fileStructure,
      mainFiles,
    };
  } catch (error) {
    throw new Error(
      `Failed to fetch repository data: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

export function parseGitHubUrl(
  url: string
): { owner: string; repo: string } | null {
  // Handle different GitHub URL formats
  const patterns = [
    /github\.com\/([^\/]+)\/([^\/]+?)(?:\.git)?(?:\/.*)?$/,
    /^([^\/]+)\/([^\/]+)$/, // Just owner/repo format
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return {
        owner: match[1],
        repo: match[2].replace(".git", ""),
      };
    }
  }

  return null;
}
