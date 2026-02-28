import { useState } from "react";

// Groq API endpoint (OpenAI-compatible)
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

export default function App() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExplain = async () => {
    if (!topic.trim()) {
      setOutput("");
      setError("Please enter a topic.");
      return;
    }

    setError("");
    setOutput("");
    setLoading(true);

    const apiKey = import.meta.env.VITE_GROQ_KEY;
    if (!apiKey) {
      setError("API key not found. Add VITE_GROQ_KEY to your .env file.");
      setLoading(false);
      return;
    }

    const systemPrompt = `You are a helpful study assistant. Format your response with these exact bold headings (use ** for bold):
**Explanation:**
**Examples:**
**Practice Questions:**
**Learning Resources:**

Adjust your explanation depth based on the selected level:
- Beginner: Explain as if talking to someone learning for the first time. Use very simple words, short sentences, and step-by-step reasoning. Avoid technical jargon. Give real-life relatable examples.
- Exam Ready: More detailed, exam-focused, key terms
- Real Life Analogy: Connect concepts to everyday situations

Always include: 1 clear explanation, 2 examples, 3 practice questions, 2 learning resource links (real URLs when possible).`;
    const userPrompt = `Explain "${topic}" at ${level} level.`;

    try {
      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.5,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `API error: ${response.status}`);
      }

      const content = data.choices?.[0]?.message?.content;
      if (content) {
        // Convert markdown-style bold (**text**) to HTML for display
        // Convert markdown links [text](url) to clickable links that open in new tab
        // Add target="_blank" to any existing <a> tags
        const formatted = content
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br />")
          .replace(
            /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
          )
          .replace(
            /<a\s+href=["']([^"']+)["'](?![^>]*target=)[^>]*>/gi,
            '<a href="$1" target="_blank" rel="noopener noreferrer">'
          );
        setOutput(formatted);
      } else {
        setError("No response from API.");
      }
    } catch (err) {
      setError(err.message || "Failed to fetch explanation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">
        <h1>Study Companion</h1>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter a topic or concept..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleExplain()}
            disabled={loading}
          />
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            disabled={loading}
          >
            <option value="Beginner">Beginner</option>
            <option value="Exam Ready">Exam Ready</option>
            <option value="Real Life Analogy">Real Life Analogy</option>
          </select>
          <button onClick={handleExplain} disabled={loading}>
            {loading ? "Loading..." : "Explain"}
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {output && (
          <div
            className="output"
            dangerouslySetInnerHTML={{ __html: output }}
          />
        )}
      </div>
    </div>
  );
}
