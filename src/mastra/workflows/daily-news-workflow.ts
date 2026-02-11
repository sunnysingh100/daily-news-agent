import {createWorkflow, createStep} from "@mastra/core/workflows";
import {z} from "zod";
import {perplexity} from "@ai-sdk/perplexity";
import {generateText} from "ai";
import nodemailer from "nodemailer";
import {
  clampImportance,
  escapeHtml,
  getCategoryColor,
  NEWS_CATEGORIES,
  normalizeCategory,
} from "../utils/news";

const newsItemSchema = z.object({
  title: z.string(),
  summary: z.string(),
  source: z.string(),
  category: z.enum(NEWS_CATEGORIES),
  importance: z.number().min(1).max(10),
});

// Step 1: Fetch news using Perplexity
const fetchNewsStep = createStep({
  id: "fetch-news",
  description:
    "Fetches the top 5 most important news items using Perplexity AI",
  inputSchema: z.object({
    categories: z.array(z.enum(NEWS_CATEGORIES)).optional(),
  }),
  outputSchema: z.object({
    news: z.array(newsItemSchema),
    searchedAt: z.string(),
  }),
  execute: async ({inputData}) => {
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

    const {text} = await generateText({
      model: perplexity("sonar-pro"),
      prompt,
    });

    // Parse the JSON response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Could not parse news response");
    }

    const newsItems = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(newsItems)) {
      throw new Error("News response was not an array");
    }

    const normalizedNews = newsItems.slice(0, 5).map((item: Record<string, unknown>) => ({
      title: String(item.title || ""),
      summary: String(item.summary || ""),
      source: String(item.source || "Unknown"),
      category: normalizeCategory(String(item.category || "world")),
      importance: clampImportance(Number(item.importance)),
    }));

    const parseResult = z.array(newsItemSchema).safeParse(normalizedNews);
    if (!parseResult.success) {
      throw new Error("News response failed schema validation");
    }

    return {
      news: parseResult.data,
      searchedAt: new Date().toISOString(),
    };
  },
});

// Step 2: Send email with the news digest
const sendEmailStep = createStep({
  id: "send-email",
  description: "Sends the news digest via Gmail",
  inputSchema: z.object({
    news: z.array(newsItemSchema),
    searchedAt: z.string(),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    messageId: z.string().optional(),
    error: z.string().optional(),
  }),
  execute: async ({inputData}) => {
    const recipientEmail = process.env.RECIPIENT_EMAIL;
    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;

    if (!recipientEmail || !gmailUser || !gmailPass) {
      return {
        success: false,
        error: "Missing email configuration in environment variables",
      };
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {user: gmailUser, pass: gmailPass},
    });

    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const newsHtml = inputData.news
      .map(
        (item, index) => `
        <div style="margin-bottom: 24px; padding: 16px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid ${getCategoryColor(item.category)};">
          <div style="margin-bottom: 8px;">
            <span style="background: ${getCategoryColor(item.category)}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; text-transform: uppercase;">
              ${escapeHtml(normalizeCategory(item.category))}
            </span>
            <span style="color: #666; font-size: 12px; margin-left: 8px;">
              ⭐ Importance: ${clampImportance(item.importance)}/10
            </span>
          </div>
          <h3 style="margin: 8px 0; color: #1a1a1a; font-size: 18px;">
            ${index + 1}. ${escapeHtml(item.title)}
          </h3>
          <p style="color: #444; line-height: 1.6; margin: 8px 0;">
            ${escapeHtml(item.summary)}
          </p>
          <p style="color: #888; font-size: 12px; margin: 0;">
            📰 Source: ${escapeHtml(item.source)}
          </p>
        </div>
      `,
      )
      .join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="color: #1a1a1a; margin: 0;">📰 Daily News Digest</h1>
            <p style="color: #666; margin: 8px 0 0 0;">${today}</p>
          </div>

          <div style="margin-bottom: 24px;">
            <p style="color: #444; font-size: 14px;">
              Good morning! Here are the top 5 most important news stories for today.
            </p>
          </div>

          ${newsHtml}

          <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #888; font-size: 12px;">
              Generated by Daily News Agent powered by AI 🌍
            </p>
          </div>
        </body>
      </html>
    `;

    try {
      const info = await transporter.sendMail({
        from: `"Daily News Agent" <${gmailUser}>`,
        to: recipientEmail,
        subject: `📰 Daily News Digest - ${today}`,
        html: emailHtml,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});

// Create the daily news workflow
export const dailyNewsWorkflow = createWorkflow({
  id: "daily-news-workflow",
  description: "Fetches top 5 important news and sends them via email",
  inputSchema: z.object({
    categories: z.array(z.enum(NEWS_CATEGORIES)).optional(),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    messageId: z.string().optional(),
    error: z.string().optional(),
  }),
})
  .then(fetchNewsStep)
  .then(sendEmailStep)
  .commit();
