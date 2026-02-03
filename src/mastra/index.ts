import {Mastra} from "@mastra/core";
import {newsAgent} from "./agents";
import {dailyNewsWorkflow} from "./workflows";

export const mastra = new Mastra({
  agents: {
    newsAgent,
  },
  workflows: {
    dailyNewsWorkflow,
  },
});
