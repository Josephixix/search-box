import { NextResponse } from "next/server";

import { createResearchResponse } from "@/lib/research";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      query?: string;
      user?: { name?: string; email?: string };
    };

    const query = body.query?.trim();

    if (!query) {
      return NextResponse.json(
        { error: "A research query is required." },
        { status: 400 },
      );
    }

    const research = await createResearchResponse(query, body.user);
    return NextResponse.json(research);
  } catch (error) {
    console.error("research route error", error);

    return NextResponse.json(
      { error: "Unable to complete the research request." },
      { status: 500 },
    );
  }
}
