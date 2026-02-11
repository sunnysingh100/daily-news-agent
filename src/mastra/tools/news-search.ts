import {createTool} from "@mastra/core/tools";
import {z} from "zod";
import {perplexity} from "@ai-sdk/perplexity";
import {generateText} from "ai";
import {
  clampImportance,
  NEWS_CATEGORIES,
  normalizeCategory,
} from "../utils/news";

const newsItemSchema = z.object({
  title: z.string().describe("The headline of the news article"),
  summary: z.string().describe("A brief 2-3 sentence summary of the news"),
  source: z.string().describe("The source/publication of the news"),
  category: z
    .enum(NEWS_CATEGORIES)
    .describe("Category: world, india, trade, or politics"),
  importance: z.number().min(1).max(10).describe("Importance score from 1-10"),
});

export const newsSearchTool = createTool({
  id: "news-search",
  description:
    "Searches for the latest news across world, India, trade, and politics categories and returns the top 5 most important news items",
  inputSchema: z.object({
    categories: z
      .array(z.enum(NEWS_CATEGORIES))
      .default([...NEWS_CATEGORIES])
      .describe("News categories to search"),
  }),
  outputSchema: z.object({
    news: z.array(newsItemSchema),
    searchedAt: z.string(),
  }),
  execute: async (inputData) => {
    const categories = inputData.categories || [...NEWS_CATEGORIES];
    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const prompt = `You are a news curator. Search for the most important and impactful news from today (${today}) across these categories: ${categories.join(", ")}.

For each news item, provide:
- A clear, concise headline
- A 2-3 sentence summary explaining why it matters
- The source/publication
- The category it belongs to
- An importance score from 1-10 based on global/regional impact

Return exactly 5 news items, prioritizing:
1. Breaking news and major developments
2. Events with significant political or economic implications
3. Stories relevant to India and global trade
4. Important policy changes or international relations updates

Format your response as a JSON array with objects containing: title, summary, source, category, importance`;

    try {
      const {text} = await generateText({
        model: perplexity("sonar-pro"),
        prompt,
      });

      // Parse the JSON response from Perplexity
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("Could not parse news response");
      }

      const newsItems = JSON.parse(jsonMatch[0]);

      if (!Array.isArray(newsItems)) {
        throw new Error("News response was not an array");
      }

      // Validate and limit to 5 items
      const validatedNews = newsItems
        .slice(0, 5)
        .map((item: Record<string, unknown>) => ({
          title: String(item.title || ""),
          summary: String(item.summary || ""),
          source: String(item.source || "Unknown"),
          category: normalizeCategory(String(item.category || "world")),
          importance: clampImportance(Number(item.importance)),
        }));

      const parseResult = z.array(newsItemSchema).safeParse(validatedNews);

      if (!parseResult.success) {
        throw new Error("News response failed schema validation");
      }

      return {
        news: parseResult.data,
        searchedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Error searching news:", error);
      throw new Error(
        `Failed to search news: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  },
});
