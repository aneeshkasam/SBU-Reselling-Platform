import { NextResponse } from "next/server";

import { generateListingAssist } from "@/lib/ai/listings";
import { listingAssistRequestSchema } from "@/lib/validation/ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = listingAssistRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid AI request.",
        },
        { status: 400 },
      );
    }

    const result = await generateListingAssist(parsed.data);

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to generate AI listing suggestions.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
