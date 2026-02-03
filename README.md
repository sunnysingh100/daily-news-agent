# Daily News Agent

An AI-powered agent that searches for daily news about world, India, trade, and politics, curates the top 5 most important stories, and emails them to you every day at 6 AM.

## Tech Stack

- **Framework**: [Mastra.ai](https://mastra.ai)
- **LLM**: Perplexity AI (sonar-pro) via Vercel AI SDK
- **Email**: Gmail via Nodemailer
- **Scheduling**: Inngest (cron)

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:

- `PERPLEXITY_API_KEY` - Get from [Perplexity API Settings](https://www.perplexity.ai/settings/api)
- `GMAIL_USER` - Your Gmail address
- `GMAIL_APP_PASSWORD` - [Create an App Password](https://myaccount.google.com/apppasswords)
- `RECIPIENT_EMAIL` - Email address to receive the daily digest

### 3. Test your configuration

```bash
# Test Perplexity API
pnpm test:perplexity

# Test email sending
pnpm test:email
```

## Usage

### Run manually

```bash
npx tsx src/run-workflow.ts
```

### Start development server

```bash
pnpm dev
```

This starts the Mastra development server with the Playground UI where you can:

- Test the news agent interactively
- Trigger the workflow manually
- View execution logs

### Deploy with Inngest

For production deployment with scheduled cron execution:

1. Create an account at [Inngest](https://www.inngest.com)
2. Add your Inngest keys to `.env`:
   ```
   INNGEST_EVENT_KEY=your_key
   INNGEST_SIGNING_KEY=your_signing_key
   ```
3. Deploy to your preferred platform (Vercel, Railway, etc.)

## Project Structure

```
src/
├── mastra/
│   ├── agents/
│   │   └── news-agent.ts    # Perplexity-powered news curator
│   ├── tools/
│   │   ├── news-search.ts   # Searches for top 5 news
│   │   └── send-email.ts    # Sends formatted email digest
│   ├── workflows/
│   │   └── daily-news-workflow.ts  # Fetch news → Send email
│   └── index.ts             # Mastra configuration
├── inngest.ts               # Cron scheduling (6 AM IST)
├── test-perplexity.ts       # API test script
├── test-email.ts            # Email test script
└── run-workflow.ts          # Manual workflow runner
```

## Schedule

The agent runs daily at **6:00 AM IST** (0:30 AM UTC).

To change the schedule, edit the cron expression in `src/inngest.ts`.
