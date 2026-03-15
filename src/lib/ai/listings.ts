import OpenAI from "openai";

import { getServerEnv } from "@/lib/env";
import {
  listingAssistResponseSchema,
  type ListingAssistRequest,
  type ListingAssistResponse,
} from "@/lib/validation/ai";

let openaiClient: OpenAI | null = null;
const MAX_CATEGORY_LENGTH = 50;

function getOpenAIClient() {
  if (openaiClient) {
    return openaiClient;
  }

  const env = getServerEnv();

  openaiClient = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });

  return openaiClient;
}

export async function generateListingAssist(
  input: ListingAssistRequest,
): Promise<ListingAssistResponse> {
  const openai = getOpenAIClient();
  const env = getServerEnv();

  const completion = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    temperature: 0.4,
    messages: [
      {
        role: "system",
        content:
          "You help university students create resale listings. Respond with valid JSON only. Keep the description practical, concise, and trustworthy. Do not invent facts about item condition or accessories. Keep suggestedCategory short and broad, under 50 characters.",
      },
      {
        role: "user",
        content: `Improve this listing draft and suggest a category.

Title: ${input.title}
Current category: ${input.category || "Unknown"}
Condition: ${input.condition}
Current description: ${input.description || "None provided"}

Return JSON with this exact shape:
{
  "suggestedCategory": "string",
  "suggestedDescription": "string",
  "sellingTips": ["string", "string", "string"]
}`,
      },
    ],
  });

  const content = completion.choices[0]?.message.content;

  if (!content) {
    throw new Error("OpenAI returned an empty response.");
  }

  const parsedJson = JSON.parse(content);

  if (
    parsedJson &&
    typeof parsedJson === "object" &&
    typeof parsedJson.suggestedCategory === "string"
  ) {
    parsedJson.suggestedCategory = parsedJson.suggestedCategory
      .trim()
      .slice(0, MAX_CATEGORY_LENGTH);
  }

  return listingAssistResponseSchema.parse(parsedJson);
}
