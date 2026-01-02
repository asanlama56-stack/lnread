export async function fetchGithubContent(url: string): Promise<string> {
  // Convert github.com URL to raw.githubusercontent.com if needed
  let fetchUrl = url;
  if (url.includes("github.com") && !url.includes("raw.githubusercontent.com")) {
    fetchUrl = url
      .replace("github.com", "raw.githubusercontent.com")
      .replace("/blob/", "/");
  }

  try {
    const response = await fetch(fetchUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch GitHub content: ${response.statusText}`);
    }
    return await response.text();
  } catch (error) {
    console.error("GitHub Fetch Error:", error);
    throw new Error("Failed to fetch content from GitHub.");
  }
}
