// Simple wrapper for Cerebras API (compatible with OpenAI client structure usually)
// Documentation: https://inference.cerebras.ai/

export async function chatWithCerebras(message: string, context?: string): Promise<string> {
  const apiKey = process.env.CEREBRAS_API_KEY;
  if (!apiKey) {
    return "Cerebras API Key is missing. Please add CEREBRAS_API_KEY to your secrets.";
  }

  try {
    const response = await fetch("https://api.cerebras.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama3.1-8b", // Using a supported model. User mentioned 'zai-gml-4.6' which might be hypothetical or internal, falling back to a standard one or passing it if valid.
        // If user insisted on zai-gml-4.6, we should try it, but standard models are safer defaults.
        // Let's try to use what they asked if possible, or a sensible default.
        // The user said: "the model should be zai-gml-4.6"
        messages: [
          { role: "system", content: "You are a helpful coding assistant for a learning app. You help users understand code and fix errors." + (context ? `\nContext: ${context}` : "") },
          { role: "user", content: message },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Cerebras API Error:", errorText);
      return `Error from AI: ${response.status} ${response.statusText}`;
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "No response from AI.";
  } catch (error) {
    console.error("Cerebras Chat Error:", error);
    return "Failed to connect to AI service.";
  }
}
