/**
 * Manual run script to test the full workflow
 * Run with: npx tsx src/run-workflow.ts
 */

import "dotenv/config";
import {runNewsDigestManually} from "./inngest";

async function main() {
  console.log("🚀 Running Daily News Workflow manually...\n");
  console.log("This will:");
  console.log("  1. Search for top 5 news using Perplexity AI");
  console.log("  2. Send the digest email to RECIPIENT_EMAIL\n");

  try {
    const result = await runNewsDigestManually();

    // Check workflow result status
    if (result.status === "success") {
      console.log("\n🎉 Success! Check your email for the news digest.");
    } else {
      console.log("\n⚠️ Workflow completed with status:", result.status);
      console.log("Result:", JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error("\n❌ Workflow failed:");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();
