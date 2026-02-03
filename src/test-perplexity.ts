/**
 * Test script to verify Perplexity API connection
 * Run with: pnpm test:perplexity
 */

import "dotenv/config";
import {perplexity} from "@ai-sdk/perplexity";
import {generateText} from "ai";

async function testPerplexityConnection() {
  console.log("🔍 Testing Perplexity API connection...\n");

  if (!process.env.PERPLEXITY_API_KEY) {
    console.error("❌ PERPLEXITY_API_KEY not found in .env file");
    process.exit(1);
  }

  try {
    const {text} = await generateText({
      model: perplexity("sonar-pro"),
      prompt:
        "What is the most important news headline today? Give me just one sentence.",
    });

    console.log("✅ Perplexity API is working!");
    console.log("\n📰 Sample response:");
    console.log(text);
  } catch (error) {
    console.error("❌ Perplexity API test failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

testPerplexityConnection();
