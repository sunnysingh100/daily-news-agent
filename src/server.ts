/**
 * Inngest API handler for deployment
 * Deploy this with Next.js, Vercel, Railway, or any Node.js host
 */

import "dotenv/config";
import {serve} from "inngest/hono";
import {Hono} from "hono";
import {inngest, dailyNewsCron} from "./inngest";

const app = new Hono();

// Health check
app.get("/", (c) => c.text("Daily News Agent API"));

// Inngest endpoint - this is where Inngest sends cron triggers
app.on(
  ["GET", "POST", "PUT"],
  "/api/inngest",
  serve({
    client: inngest,
    functions: [dailyNewsCron],
  }),
);

export default app;
