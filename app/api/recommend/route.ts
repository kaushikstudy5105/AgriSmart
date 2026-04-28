import { NextResponse } from "next/server";
import { getRecommendation, type SoilInput } from "@/lib/agri-engine";
import { validateSoilInput } from "@/lib/validation";

export async function POST(request: Request) {
  const input = (await request.json()) as Partial<SoilInput>;
  const validationError = validateSoilInput(input);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  return NextResponse.json(getRecommendation(input as SoilInput));
}
