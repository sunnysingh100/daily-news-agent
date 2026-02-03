/**
 * Start the server locally
 * Run with: pnpm start
 */

import "dotenv/config";
import {serve} from "@hono/node-server";
import app from "./server";

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;

console.log(`🚀 Daily News Agent server starting on port ${port}`);
console.log(`📍 Inngest endpoint: http://localhost:${port}/api/inngest`);

serve({
  fetch: app.fetch,
  port,
});
