import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());

// Claude API proxy endpoint
app.post("/api/search", async (req, res) => {
  const { criteria, apiKey } = req.body;

  if (!apiKey) {
    return res.status(400).json({ error: "API key is required" });
  }

  if (!criteria) {
    return res.status(400).json({ error: "Search criteria is required" });
  }

  const prompt = buildSearchPrompt(criteria);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Claude API error:", response.status, error);
      return res.status(response.status).json({
        error: `Claude API error: ${response.status}`,
        details: error,
      });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || "";

    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return res.status(500).json({
        error: "Could not parse prospect data from response",
        raw: text,
      });
    }

    const prospects = JSON.parse(jsonMatch[0]);
    return res.json({ prospects });
  } catch (err) {
    console.error("Search error:", err);
    return res.status(500).json({ error: err.message });
  }
});

function buildSearchPrompt(criteria) {
  const { industry, location, companySize, keywords, resultCount } = criteria;

  return `You are a B2B sales prospecting assistant. Generate ${resultCount || 10} realistic business prospect leads based on these criteria:

Industry: ${industry || "Any"}
Location: ${location || "Any"}
Company Size: ${companySize || "Any"}
Keywords/Focus: ${keywords || "General"}

For each prospect, return a JSON array with objects containing:
- companyName: Real-sounding company name appropriate for the industry
- contactName: A realistic full name for the decision-maker
- title: Their job title (C-suite, VP, Director level)
- email: A realistic business email (firstname.lastname@companydomain.com)
- phone: A realistic phone number with area code matching the location
- city: City name
- state: State/province (full name, not abbreviated)
- country: Country name
- industry: Specific sub-industry or niche
- companySize: Employee count range (e.g. "51-200")
- website: A realistic company website URL
- description: 1-2 sentence description of the company and why they're a good prospect
- relevanceScore: A number 1-100 indicating how well they match the criteria

Return ONLY the JSON array, no other text. Make the data realistic and varied — different company types, contact levels, and locations within the specified region.`;
}

// Serve static files in production
app.use(express.static(join(__dirname, "../dist")));
app.get("*", (req, res) => {
  res.sendFile(join(__dirname, "../dist/index.html"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`WML Prospecting Tool server running on port ${PORT}`);
});
