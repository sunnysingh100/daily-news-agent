import {Inngest} from "inngest";
import {dailyNewsWorkflow} from "./mastra/workflows";

// Initialize Inngest client
export const inngest = new Inngest({
  id: "daily-news-agent",
  name: "Daily News Agent",
});

// Create the cron-scheduled workflow function
export const dailyNewsCron = inngest.createFunction(
  {
    id: "daily-news-cron",
    name: "Daily News Digest",
  },
  // Cron: 6 AM IST (India Standard Time = UTC+5:30)
  // 6:00 AM IST = 0:30 AM UTC
  {cron: "30 0 * * *"},
  async ({step}) => {
    const result = await step.run("execute-workflow", async () => {
      const run = await dailyNewsWorkflow.createRun();
      const output = await run.start({
        inputData: {
          categories: ["world", "india", "trade", "politics"],
        },
      });
      return output;
    });

    return result;
  },
);

// For local development, you can also run the workflow manually
export async function runNewsDigestManually() {
  console.log("🔍 Starting news search...");

  const run = await dailyNewsWorkflow.createRun();
  const result = await run.start({
    inputData: {
      categories: ["world", "india", "trade", "politics"],
    },
  });

  console.log("✅ Workflow completed:", result);
  return result;
}
